import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';

const pilarHasilPutSchema = z.object({
  id_pilarHasil: z.union([
    z.string().trim().min(1, 'id_pilarHasil wajib diisi'),
    z.number().int().positive('id_pilarHasil tidak valid')
  ]),
  skor_pilarHasil: z.preprocess(
    (v) => (v === null || v === '' ? undefined : v),
    z.coerce
      .number({ invalid_type_error: 'skor_pilarHasil harus berupa angka' })
      .finite('skor_pilarHasil tidak valid')
      .min(0, 'skor_pilarHasil tidak boleh negatif')
  )
});

export async function PUT(request: Request) {
  try {
    const { userId, sessionClaims } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const role = (sessionClaims?.metadata as { role?: string } | undefined)
      ?.role;
    if (role !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Hanya admin yang dapat mengubah skor' },
        { status: 403 }
      );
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

    const parsed = pilarHasilPutSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || 'Data permintaan tidak valid'
        },
        { status: 400 }
      );
    }

    const { id_pilarHasil, skor_pilarHasil } = parsed.data;

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('pilarHasil')
      .update({ skor_pilarHasil })
      .eq('id_pilarHasil', id_pilarHasil)
      .select()
      .maybeSingle();

    if (error) {
      // eslint-disable-next-line no-console
      console.error('[API-PILAR-HASIL] Supabase update error:', error);
      return NextResponse.json(
        { error: 'Gagal memperbarui skor pilarHasil' },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: 'Data pilarHasil tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data });
  } catch (err: unknown) {
    // eslint-disable-next-line no-console
    console.error('[API-PILAR-HASIL] Unexpected error:', err);
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal server' },
      { status: 500 }
    );
  }
}
