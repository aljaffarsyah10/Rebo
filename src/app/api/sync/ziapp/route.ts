import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import {
  generateZIAPPSyncPayloadAction,
  getZIAPPSyncSummaryAction,
  markAsSyncedToZIAPPAction
} from '@/actions/ziapp-sync-actions';

export const dynamic = 'force-dynamic';

const ziappGetQuerySchema = z.object({
  periodeId: z.string().trim().min(1).max(100).optional(),
  status: z.enum(['ready', 'synced', 'all']).default('ready'),
  summary: z.enum(['true', 'false']).optional()
});

const ziappPostBodySchema = z
  .object({
    id_pertanyaan: z
      .union([z.string().trim().min(1).max(100), z.number().int().positive()])
      .optional(),
    idPertanyaan: z
      .union([z.string().trim().min(1).max(100), z.number().int().positive()])
      .optional(),
    id_periode: z.string().trim().min(1).max(100).optional(),
    idPeriode: z.string().trim().min(1).max(100).optional(),
    notes: z.string().trim().max(1000).optional()
  })
  .refine(
    (data) =>
      data.id_pertanyaan !== undefined || data.idPertanyaan !== undefined,
    {
      message: 'Field "id_pertanyaan" wajib disertakan.'
    }
  );

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers':
    'Content-Type, Authorization, X-Requested-With, x-api-key',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
  Expires: '0'
};

/**
 * Pre-flight OPTIONS Handler untuk dukungan CORS Ekstensi Chrome / Script Helper
 */
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: CORS_HEADERS
  });
}

/**
 * GET Handler: Mengambil payload JSON indikator dan berkas bukti siap sinkronisasi ke Web Pusat ZIAPP
 *
 * Query Parameters:
 * - `periodeId` (string, opsional): ID periode evaluasi spesifik.
 * - `status` (string, opsional):
 *     - 'ready' (default): Hanya indikator berstatus 'READY_FOR_ZIAPP'.
 *     - 'synced': Hanya indikator yang sudah berstatus 'SYNCED_TO_ZIAPP'.
 *     - 'all': Seluruh indikator yang siap kirim maupun telah tersinkron.
 * - `summary` (boolean, opsional): Jika 'true', mengembalikan ringkasan statistik KPI ZIAPP.
 */
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: CORS_HEADERS }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const parsedQuery = ziappGetQuerySchema.safeParse({
      periodeId: searchParams.get('periodeId') ?? undefined,
      status: searchParams.get('status')?.toLowerCase() ?? undefined,
      summary: searchParams.get('summary')?.toLowerCase() ?? undefined
    });

    if (!parsedQuery.success) {
      return NextResponse.json(
        {
          error: 'Parameter query tidak valid.',
          details: parsedQuery.error.flatten().fieldErrors
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const { periodeId, status: filterStatus, summary } = parsedQuery.data;
    const isSummaryOnly = summary === 'true';

    // Jika parameter summary=true diminta
    if (isSummaryOnly) {
      const summaryResult = await getZIAPPSyncSummaryAction(periodeId);
      if (!summaryResult.success || !summaryResult.data) {
        return NextResponse.json(
          { error: summaryResult.error || 'Gagal memuat ringkasan ZIAPP.' },
          { status: 500, headers: CORS_HEADERS }
        );
      }
      return NextResponse.json(
        {
          success: true,
          data: summaryResult.data
        },
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // Ambil payload lengkap
    const payloadResult = await generateZIAPPSyncPayloadAction(periodeId);
    if (!payloadResult.success || !payloadResult.payload) {
      return NextResponse.json(
        {
          error:
            payloadResult.error ||
            'Gagal menghasilkan payload sinkronisasi ZIAPP.'
        },
        { status: 500, headers: CORS_HEADERS }
      );
    }

    let items = payloadResult.payload.items;

    if (filterStatus === 'ready') {
      items = items.filter((item) => item.ziapp_status === 'READY_FOR_ZIAPP');
    } else if (filterStatus === 'synced') {
      items = items.filter((item) => item.ziapp_status === 'SYNCED_TO_ZIAPP');
    }

    const filteredPayload = {
      ...payloadResult.payload,
      metadata: {
        ...payloadResult.payload.metadata,
        filter: filterStatus,
        total_items: items.length
      },
      items
    };

    return NextResponse.json(
      {
        success: true,
        ...filteredPayload
      },
      {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'application/json; charset=utf-8'
        }
      }
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error('[API-SYNC-ZIAPP] Unexpected error:', error);
    return NextResponse.json(
      {
        error: 'Terjadi kesalahan internal saat mengambil payload ZIAPP.'
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}

/**
 * POST Handler: Menerima konfirmasi dari ekstensi peramban atau script otomasi
 * saat sebuah indikator berhasil disubmit/diisikan ke Web Pusat ZIAPP
 *
 * Body JSON:
 * - `id_pertanyaan` (string | number, wajib)
 * - `id_periode` (string, opsional)
 * - `notes` (string, opsional)
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401, headers: CORS_HEADERS }
      );
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Payload JSON tidak valid.' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const parsedBody = ziappPostBodySchema.safeParse(rawBody);
    if (!parsedBody.success) {
      return NextResponse.json(
        {
          error:
            parsedBody.error.issues[0]?.message ||
            'Data permintaan tidak valid.'
        },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    const body = parsedBody.data;
    const idPertanyaan = (body.id_pertanyaan ?? body.idPertanyaan)!;
    const idPeriode = body.id_periode ?? body.idPeriode;
    const notes =
      body.notes || 'Disinkronkan via API Endpoint / REBO Sync Assistant';

    const result = await markAsSyncedToZIAPPAction(
      idPertanyaan,
      idPeriode,
      notes
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Gagal memperbarui status ZIAPP.' },
        { status: 400, headers: CORS_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: result.message,
        data: result.data
      },
      { status: 200, headers: CORS_HEADERS }
    );
  } catch (error: unknown) {
    // eslint-disable-next-line no-console
    console.error('[API-SYNC-ZIAPP-POST] Unexpected error:', error);
    return NextResponse.json(
      {
        error: 'Gagal memproses konfirmasi sinkronisasi ZIAPP.'
      },
      { status: 500, headers: CORS_HEADERS }
    );
  }
}
