/* eslint-disable no-console */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireAuthUser, requireRole } from '@/lib/auth/server-guard';
import {
  FasilitasDifabelItem,
  FasilitasSummary,
  KategoriFasilitas,
  KondisiFasilitas,
  DEFAULT_MOCK_FASILITAS_DIFABEL,
  calculateFasilitasSummary
} from '@/lib/accessibility/fasilitas-types';

export interface FasilitasFilterParams {
  kategori?: string;
  kondisi?: string;
  search?: string;
  isTersediaOnly?: boolean;
}

function mapRowToFasilitasItem(row: Record<string, any>): FasilitasDifabelItem {
  return {
    id: String(row.id),
    nama_fasilitas: String(row.nama_fasilitas),
    kategori: row.kategori as KategoriFasilitas,
    kondisi: row.kondisi as KondisiFasilitas,
    lokasi_spesifik: String(row.lokasi_spesifik),
    deskripsi: String(row.deskripsi || ''),
    standar_regulasi: String(row.standar_regulasi || ''),
    foto_dokumentasi_url: String(row.foto_dokumentasi_url || ''),
    is_tersedia: Boolean(row.is_tersedia),
    terakhir_diperiksa: String(row.terakhir_diperiksa || ''),
    petugas_pemeriksa: String(row.petugas_pemeriksa || ''),
    spesifikasi_teknis: row.spesifikasi_teknis
      ? String(row.spesifikasi_teknis)
      : undefined
  };
}

async function fetchOrSeedFasilitas(): Promise<FasilitasDifabelItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('rebo_fasilitas_difabel')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    const { data: seeded, error: seedError } = await supabase
      .from('rebo_fasilitas_difabel')
      .upsert(DEFAULT_MOCK_FASILITAS_DIFABEL, { onConflict: 'id' })
      .select('*')
      .order('id', { ascending: true });

    if (seedError) {
      throw new Error(seedError.message);
    }

    return (seeded || []).map(mapRowToFasilitasItem);
  }

  return data.map(mapRowToFasilitasItem);
}

/**
 * 1. Mengambil Daftar Fasilitas Difabel & Ringkasan Metrik Inklusivitas
 */
export async function getFasilitasDifabelListAction(
  filter?: FasilitasFilterParams
): Promise<{
  success: boolean;
  data: FasilitasDifabelItem[];
  summary: FasilitasSummary;
  error?: string;
}> {
  try {
    const allItems = await fetchOrSeedFasilitas();
    let list = [...allItems];

    if (filter?.kategori && filter.kategori !== 'ALL') {
      list = list.filter((item) => item.kategori === filter.kategori);
    }

    if (filter?.kondisi && filter.kondisi !== 'ALL') {
      list = list.filter((item) => item.kondisi === filter.kondisi);
    }

    if (filter?.isTersediaOnly) {
      list = list.filter((item) => item.is_tersedia);
    }

    if (filter?.search && filter.search.trim() !== '') {
      const q = filter.search.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.nama_fasilitas.toLowerCase().includes(q) ||
          item.lokasi_spesifik.toLowerCase().includes(q) ||
          item.deskripsi.toLowerCase().includes(q) ||
          item.standar_regulasi.toLowerCase().includes(q) ||
          item.petugas_pemeriksa.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      if (a.is_tersedia === b.is_tersedia) {
        return a.id.localeCompare(b.id);
      }
      return a.is_tersedia ? -1 : 1;
    });

    const summary = calculateFasilitasSummary(allItems);

    return {
      success: true,
      data: list,
      summary
    };
  } catch (err: any) {
    console.error('[Fasilitas] Gagal mengambil daftar fasilitas difabel:', err);
    return {
      success: false,
      data: [],
      summary: calculateFasilitasSummary([]),
      error: err?.message || 'Gagal memuat data fasilitas ramah difabel'
    };
  }
}

/**
 * 2. Menambah atau Memperbarui Data Sarana Inklusif beserta Foto & Regulasi
 */
export async function saveFasilitasDifabelAction(
  input: Partial<FasilitasDifabelItem> & {
    nama_fasilitas: string;
    kategori: KategoriFasilitas;
  }
): Promise<{
  success: boolean;
  data?: FasilitasDifabelItem;
  summary?: FasilitasSummary;
  error?: string;
}> {
  try {
    const guard = await requireAuthUser();
    if (!guard.ok) {
      return {
        success: false,
        error: guard.error
      };
    }

    const supabase = await createClient();
    const isEdit = Boolean(input.id);
    let targetItem: FasilitasDifabelItem;

    if (isEdit && input.id) {
      const { data: existingRow, error: findError } = await supabase
        .from('rebo_fasilitas_difabel')
        .select('*')
        .eq('id', input.id)
        .maybeSingle();

      if (findError) {
        return { success: false, error: findError.message };
      }
      if (!existingRow) {
        return { success: false, error: 'Fasilitas tidak ditemukan' };
      }

      const existing = mapRowToFasilitasItem(existingRow);
      const updatedPayload: FasilitasDifabelItem = {
        ...existing,
        ...input,
        id: existing.id,
        terakhir_diperiksa:
          input.terakhir_diperiksa || new Date().toISOString().split('T')[0]
      };

      const { data: updated, error: updateError } = await supabase
        .from('rebo_fasilitas_difabel')
        .update(updatedPayload)
        .eq('id', existing.id)
        .select('*')
        .single();

      if (updateError) {
        return { success: false, error: updateError.message };
      }

      targetItem = mapRowToFasilitasItem(updated);
    } else {
      const { data: existingIds, error: listErr } = await supabase
        .from('rebo_fasilitas_difabel')
        .select('id');

      if (listErr) {
        return { success: false, error: listErr.message };
      }

      const maxNum = (existingIds || []).reduce((max, row) => {
        const match = String(row.id).match(/(\d+)$/);
        const num = match ? parseInt(match[1], 10) : 0;
        return num > max ? num : max;
      }, 0);
      const newId = `FAS-${String(maxNum + 1).padStart(3, '0')}`;

      const newPayload: FasilitasDifabelItem = {
        id: newId,
        nama_fasilitas: input.nama_fasilitas,
        kategori: input.kategori,
        kondisi: input.kondisi || 'SANGAT_BAIK',
        lokasi_spesifik:
          input.lokasi_spesifik ||
          'Ruang Pelayanan Statistik Terpadu (PST) BPS Sitaro',
        deskripsi: input.deskripsi || '',
        standar_regulasi:
          input.standar_regulasi ||
          'PermenPAN-RB No. 90/2021 tentang Pembangunan Fasilitas Ramah Kelompok Rentan',
        foto_dokumentasi_url:
          input.foto_dokumentasi_url ||
          'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80',
        is_tersedia: input.is_tersedia !== undefined ? input.is_tersedia : true,
        terakhir_diperiksa:
          input.terakhir_diperiksa || new Date().toISOString().split('T')[0],
        petugas_pemeriksa:
          input.petugas_pemeriksa || 'Tim Kepatuhan Pelayanan PST BPS Sitaro',
        spesifikasi_teknis: input.spesifikasi_teknis || ''
      };

      const { data: inserted, error: insertError } = await supabase
        .from('rebo_fasilitas_difabel')
        .insert(newPayload)
        .select('*')
        .single();

      if (insertError) {
        return { success: false, error: insertError.message };
      }

      targetItem = mapRowToFasilitasItem(inserted);
    }

    const allItems = await fetchOrSeedFasilitas();
    const summary = calculateFasilitasSummary(allItems);
    revalidatePath('/rebo/fasilitas-difabel');

    return {
      success: true,
      data: targetItem,
      summary
    };
  } catch (err: any) {
    console.error('[Fasilitas] Gagal menyimpan sarana difabel:', err);
    return {
      success: false,
      error: err?.message || 'Gagal menyimpan sarana difabel'
    };
  }
}

/**
 * 3. Toggle Status Ketersediaan Sarana Inklusif (Tersedia vs Sedang Pemeliharaan)
 */
export async function toggleFasilitasStatusAction(
  id: string,
  isTersedia: boolean
): Promise<{
  success: boolean;
  data?: FasilitasDifabelItem;
  summary?: FasilitasSummary;
  error?: string;
}> {
  try {
    const guard = await requireAuthUser();
    if (!guard.ok) {
      return {
        success: false,
        error: guard.error
      };
    }

    const supabase = await createClient();
    const { data: updated, error: updateError } = await supabase
      .from('rebo_fasilitas_difabel')
      .update({
        is_tersedia: isTersedia,
        terakhir_diperiksa: new Date().toISOString().split('T')[0]
      })
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (updateError) {
      return { success: false, error: updateError.message };
    }
    if (!updated) {
      return { success: false, error: 'Fasilitas tidak ditemukan' };
    }

    const allItems = await fetchOrSeedFasilitas();
    const summary = calculateFasilitasSummary(allItems);
    revalidatePath('/rebo/fasilitas-difabel');

    return {
      success: true,
      data: mapRowToFasilitasItem(updated),
      summary
    };
  } catch (err: any) {
    console.error('[Fasilitas] Gagal toggle status fasilitas:', err);
    return {
      success: false,
      error: err?.message || 'Gagal memperbarui status ketersediaan fasilitas'
    };
  }
}

/**
 * 4. Hapus Sarana Inklusif
 */
export async function deleteFasilitasDifabelAction(id: string): Promise<{
  success: boolean;
  summary?: FasilitasSummary;
  error?: string;
}> {
  try {
    const guard = await requireRole(['admin', 'tpi']);
    if (!guard.ok) {
      return {
        success: false,
        error: guard.error
      };
    }

    const supabase = await createClient();
    const { data: deleted, error: deleteError } = await supabase
      .from('rebo_fasilitas_difabel')
      .delete()
      .eq('id', id)
      .select('id');

    if (deleteError) {
      return { success: false, error: deleteError.message };
    }

    if (!deleted || deleted.length === 0) {
      return { success: false, error: 'Fasilitas tidak ditemukan' };
    }

    const { data: remaining, error: remError } = await supabase
      .from('rebo_fasilitas_difabel')
      .select('*');

    if (remError) {
      return { success: false, error: remError.message };
    }

    const summary = calculateFasilitasSummary(
      (remaining || []).map(mapRowToFasilitasItem)
    );
    revalidatePath('/rebo/fasilitas-difabel');

    return {
      success: true,
      summary
    };
  } catch (err: any) {
    console.error('[Fasilitas] Gagal menghapus fasilitas:', err);
    return {
      success: false,
      error: err?.message || 'Gagal menghapus fasilitas'
    };
  }
}

/**
 * 5. Reset Data Fasilitas ke Kondisi Default Mock 2026
 */
export async function resetFasilitasToDefaultAction(): Promise<{
  success: boolean;
  data: FasilitasDifabelItem[];
  summary: FasilitasSummary;
  error?: string;
}> {
  try {
    const guard = await requireRole(['admin']);
    if (!guard.ok) {
      return {
        success: false,
        data: [],
        summary: calculateFasilitasSummary([]),
        error: guard.error
      };
    }

    const supabase = await createClient();
    const { error: deleteError } = await supabase
      .from('rebo_fasilitas_difabel')
      .delete()
      .neq('id', '');

    if (deleteError) {
      return {
        success: false,
        data: [],
        summary: calculateFasilitasSummary([]),
        error: deleteError.message
      };
    }

    const { data: inserted, error: insertError } = await supabase
      .from('rebo_fasilitas_difabel')
      .insert(DEFAULT_MOCK_FASILITAS_DIFABEL)
      .select('*')
      .order('id', { ascending: true });

    if (insertError) {
      return {
        success: false,
        data: [],
        summary: calculateFasilitasSummary([]),
        error: insertError.message
      };
    }

    const items = (inserted || []).map(mapRowToFasilitasItem);
    const summary = calculateFasilitasSummary(items);
    revalidatePath('/rebo/fasilitas-difabel');

    return {
      success: true,
      data: items,
      summary
    };
  } catch (err: any) {
    console.error('[Fasilitas] Gagal reset fasilitas:', err);
    return {
      success: false,
      data: [],
      summary: calculateFasilitasSummary([]),
      error: err?.message || 'Gagal mereset data fasilitas'
    };
  }
}
