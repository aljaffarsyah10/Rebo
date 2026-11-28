import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const idPertanyaanSchema = z.union([
  z.string().trim().min(1, 'id_pertanyaan wajib diisi'),
  z.number().int().positive('id_pertanyaan tidak valid')
]);

const optionalNullableNumber = z
  .union([z.number().finite(), z.null()])
  .optional();

const optionalNullableString = z.union([z.string(), z.null()]).optional();

const postBuktiSchema = z.object({
  id_pertanyaan: idPertanyaanSchema,
  link_bukti: z.string().trim().min(1, 'link_bukti wajib diisi'),
  id_kategori: optionalNullableNumber,
  nilai_akhir: optionalNullableNumber,
  catatan_user: optionalNullableString,
  catatan_koordinator: optionalNullableString
});

const putBuktiSchema = z.object({
  id_pertanyaan: idPertanyaanSchema,
  link_bukti: z.string().trim().min(1).optional(),
  id_kategori: optionalNullableNumber,
  nilai_akhir: optionalNullableNumber,
  catatan_user: optionalNullableString,
  catatan_koordinator: optionalNullableString
});

// POST handler - create or upsert a record.
export async function POST(request: Request) {
  try {
    const { userId } = await auth();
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

    const parsed = postBuktiSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || 'Data permintaan tidak valid'
        },
        { status: 400 }
      );
    }

    const {
      link_bukti,
      id_kategori,
      id_pertanyaan,
      nilai_akhir,
      catatan_user,
      catatan_koordinator
    } = parsed.data;

    const supabase = await createClient();
    const insertData: Record<string, unknown> = {
      id_pertanyaan,
      link_bukti
    };
    if (id_kategori !== undefined) insertData.id_kategori = id_kategori;
    if (nilai_akhir !== undefined) insertData.nilai_akhir = nilai_akhir;
    if (catatan_user !== undefined) insertData.catatan_user = catatan_user;
    if (catatan_koordinator !== undefined) {
      insertData.catatan_koordinator = catatan_koordinator;
    }

    // Use upsert to avoid duplicate primary key errors when a record for
    // the given id_pertanyaan already exists. onConflict set to id_pertanyaan.
    const { data, error } = await supabase
      .from('buktiDukung')
      .upsert(insertData, { onConflict: 'id_pertanyaan' })
      .select()
      .single();

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[API-ROOT-POST] Supabase upsert error:', error);
      return NextResponse.json(
        { error: 'Gagal menyimpan data bukti dukung' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    // eslint-disable-next-line no-console
    console.error('[API-ROOT-POST] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}

// PUT handler - update an existing record. Only `id_pertanyaan` is required;
// update payload will include only provided fields to avoid overwriting with undefined.
export async function PUT(request: Request) {
  try {
    const { userId } = await auth();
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

    const parsed = putBuktiSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            'id_pertanyaan wajib diisi untuk melakukan update'
        },
        { status: 400 }
      );
    }

    const {
      link_bukti,
      id_kategori,
      id_pertanyaan,
      nilai_akhir,
      catatan_user,
      catatan_koordinator
    } = parsed.data;

    // Build update payload with only present fields
    const updateData: Record<string, unknown> = {};
    if (link_bukti !== undefined) updateData.link_bukti = link_bukti;
    if (id_kategori !== undefined) updateData.id_kategori = id_kategori;
    if (nilai_akhir !== undefined) updateData.nilai_akhir = nilai_akhir;
    if (catatan_user !== undefined) updateData.catatan_user = catatan_user;
    if (catatan_koordinator !== undefined)
      updateData.catatan_koordinator = catatan_koordinator;

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: 'Tidak ada field yang diberikan untuk diupdate' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase
      .from('buktiDukung')
      .update(updateData)
      .eq('id_pertanyaan', id_pertanyaan);

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[API-ROOT-PUT] Supabase update error:', error);
      return NextResponse.json(
        { error: 'Gagal memperbarui data bukti dukung' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    // eslint-disable-next-line no-console
    console.error('[API-ROOT-PUT] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}
