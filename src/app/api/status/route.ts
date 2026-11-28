import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const statusPostSchema = z.object({
  id_pertanyaan: z.union([
    z.string().trim().min(1, 'id_pertanyaan wajib diisi'),
    z.number().int().positive('id_pertanyaan tidak valid')
  ]),
  status: z
    .string()
    .trim()
    .min(1, 'status wajib diisi')
    .refine(
      (val) =>
        /dikirim|disetujui|approve|approved|ditolak|reject|rejected/i.test(val),
      { message: 'Nilai status tidak dikenali' }
    )
});

// POST: update status for a bukti
async function postHandler(request: Request) {
  try {
    const { userId, sessionClaims } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let rawBody: unknown;
    try {
      rawBody = await request.json();
    } catch {
      return NextResponse.json(
        { error: 'Payload JSON tidak valid' },
        { status: 400 }
      );
    }

    const parsed = statusPostSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            'id_pertanyaan dan status wajib diisi dengan benar'
        },
        { status: 400 }
      );
    }

    const { id_pertanyaan, status } = parsed.data;

    // Role validation: Approve and Reject actions are restricted to admin
    const isApproveReject =
      /disetujui|approve|approved|ditolak|reject|rejected/i.test(status);
    const role = (sessionClaims?.metadata as { role?: string } | undefined)
      ?.role;
    if (isApproveReject && role !== 'admin') {
      return NextResponse.json(
        {
          error:
            'Forbidden: Hanya admin yang dapat menyetujui atau menolak bukti'
        },
        { status: 403 }
      );
    }

    const supabase = await createClient();

    // Build update payload. Do NOT write a non-existent `status` column.
    // The DB column is `status_kelengkapan` (numeric completeness state).
    const updatePayload: { status_kelengkapan?: number } = {};
    if (/dikirim/i.test(status)) {
      updatePayload.status_kelengkapan = 1;
    } else if (/disetujui|approve|approved/i.test(status)) {
      updatePayload.status_kelengkapan = 2;
    } else if (/ditolak|reject|rejected/i.test(status)) {
      // rejected -> mark with completeness code 3
      updatePayload.status_kelengkapan = 3;
    }

    // Update the status on the existing buktiDukung row for the pertanyaan
    // also join the `statusBukti` relation so caller can get `nama_status` immediately
    const { data, error } = await supabase
      .from('buktiDukung')
      .update(updatePayload)
      .eq('id_pertanyaan', id_pertanyaan)
      .select('*, statusBukti (id_status, nama_status)')
      .maybeSingle();

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[API-STATUS] Supabase update error:', error);
      return NextResponse.json(
        { error: 'Gagal memperbarui status bukti dukung' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Bukti dukung tidak ditemukan untuk pertanyaan ini' },
        { status: 404 }
      );
    }

    // flatten nama_status for convenience and include a compatibility `status` string
    const flattened = {
      ...data,
      nama_status: (data as any)?.statusBukti?.nama_status ?? null,
      status_kelengkapan: (data as any)?.status_kelengkapan ?? null,
      // include `status` field so older client code that reads res.data.status keeps working
      status: status
    };

    return NextResponse.json({ success: true, data: flattened });
  } catch (err: unknown) {
    // eslint-disable-next-line no-console
    console.error('[API-STATUS-POST] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}

// GET: return list of status options from statusBukti table
async function getHandler() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('statusBukti')
      .select('id_status, nama_status')
      .order('id_status', { ascending: true });
    if (error) {
      // eslint-disable-next-line no-console
      console.error('[API-STATUS-GET] Supabase query error:', error);
      return NextResponse.json(
        { error: 'Gagal memuat daftar status' },
        { status: 500 }
      );
    }
    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    // eslint-disable-next-line no-console
    console.error('[API-STATUS-GET] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}

export { postHandler as POST, getHandler as GET };
