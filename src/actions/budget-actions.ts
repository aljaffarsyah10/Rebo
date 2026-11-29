/* eslint-disable no-console */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireAuthUser, requireRole } from '@/lib/auth/server-guard';
import {
  ItemAnggaranZI,
  BudgetSummary,
  DEFAULT_MOCK_BUDGET_ITEMS,
  calculateBudgetSummary,
  StatusPelaksanaanAnggaran
} from '@/lib/budget/budget-types';

/**
 * Parameter filter untuk query anggaran ZI
 */
interface BudgetFilterParams {
  pilar_id?: number | 'ALL';
  status?: StatusPelaksanaanAnggaran | 'ALL';
  search?: string;
  tahun?: number;
}

function mapRowToBudgetItem(row: Record<string, any>): ItemAnggaranZI {
  return {
    id: String(row.id),
    kode_mak: String(row.kode_mak),
    nama_kegiatan: String(row.nama_kegiatan),
    pilar_id: Number(row.pilar_id),
    pagu_anggaran_rp: Number(row.pagu_anggaran_rp) || 0,
    realisasi_anggaran_rp: Number(row.realisasi_anggaran_rp) || 0,
    sisa_anggaran_rp: Number(row.sisa_anggaran_rp) || 0,
    persentase_penyerapan: Number(row.persentase_penyerapan) || 0,
    status_pelaksanaan: row.status_pelaksanaan as StatusPelaksanaanAnggaran,
    tanggal_kegiatan: String(row.tanggal_kegiatan),
    no_spj_atau_bukti: String(row.no_spj_atau_bukti || '-'),
    keterangan: String(row.keterangan || ''),
    tahun: row.tahun ? Number(row.tahun) : 2026,
    penanggung_jawab: row.penanggung_jawab
      ? String(row.penanggung_jawab)
      : 'Tim Kerja ZI BPS Sitaro'
  };
}

async function fetchOrSeedBudgetItems(): Promise<ItemAnggaranZI[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('rebo_budget_items')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    const seedPayload = DEFAULT_MOCK_BUDGET_ITEMS.map((item) => ({
      ...item,
      tahun: item.tahun || 2026,
      penanggung_jawab: item.penanggung_jawab || 'Tim Kerja ZI BPS Sitaro'
    }));

    const { data: seeded, error: seedError } = await supabase
      .from('rebo_budget_items')
      .upsert(seedPayload, { onConflict: 'id' })
      .select('*')
      .order('id', { ascending: true });

    if (seedError) {
      throw new Error(seedError.message);
    }

    return (seeded || []).map(mapRowToBudgetItem);
  }

  return data.map(mapRowToBudgetItem);
}

/**
 * 1. Mengambil Daftar Anggaran ZI & Ringkasan Metrik
 */
export async function getBudgetListAction(
  tahunOrFilter?: number | BudgetFilterParams
): Promise<{
  success: boolean;
  data: ItemAnggaranZI[];
  summary: BudgetSummary;
  error?: string;
}> {
  try {
    let filter: BudgetFilterParams = {};
    if (typeof tahunOrFilter === 'number') {
      filter.tahun = tahunOrFilter;
    } else if (tahunOrFilter && typeof tahunOrFilter === 'object') {
      filter = tahunOrFilter;
    }

    const allItems = await fetchOrSeedBudgetItems();
    let list = [...allItems];

    if (filter.tahun) {
      list = list.filter((item) => (item.tahun || 2026) === filter.tahun);
    }

    if (filter.pilar_id && filter.pilar_id !== 'ALL') {
      list = list.filter((item) => item.pilar_id === filter.pilar_id);
    }

    if (filter.status && filter.status !== 'ALL') {
      list = list.filter((item) => item.status_pelaksanaan === filter.status);
    }

    if (filter.search && filter.search.trim() !== '') {
      const q = filter.search.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.nama_kegiatan.toLowerCase().includes(q) ||
          item.kode_mak.toLowerCase().includes(q) ||
          item.no_spj_atau_bukti.toLowerCase().includes(q) ||
          item.keterangan.toLowerCase().includes(q) ||
          (item.penanggung_jawab &&
            item.penanggung_jawab.toLowerCase().includes(q))
      );
    }

    list.sort((a, b) => a.id.localeCompare(b.id));

    const baseItemsForSummary = filter.tahun
      ? allItems.filter((item) => (item.tahun || 2026) === filter.tahun)
      : allItems;

    const summary = calculateBudgetSummary(baseItemsForSummary);

    return {
      success: true,
      data: list,
      summary
    };
  } catch (error: any) {
    console.error('Error in getBudgetListAction:', error);
    return {
      success: false,
      data: [],
      summary: calculateBudgetSummary([]),
      error: error?.message || 'Gagal memuat data anggaran ZI'
    };
  }
}

/**
 * 2. Menyimpan atau Memperbarui Item Anggaran ZI
 */
export async function saveBudgetItemAction(
  data: Partial<ItemAnggaranZI> & {
    nama_kegiatan: string;
    kode_mak: string;
    pilar_id: number;
    pagu_anggaran_rp: number;
  }
): Promise<{
  success: boolean;
  item?: ItemAnggaranZI;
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
    const pagu = Math.max(0, Number(data.pagu_anggaran_rp) || 0);
    const realisasi = Math.max(0, Number(data.realisasi_anggaran_rp) || 0);
    const sisa = Math.max(0, pagu - realisasi);
    const persentase =
      pagu > 0 ? Number(((realisasi / pagu) * 100).toFixed(2)) : 0;

    let status = data.status_pelaksanaan;
    if (!status) {
      if (realisasi >= pagu && pagu > 0) {
        status = 'SELESAI';
      } else if (realisasi > 0) {
        status = 'SEDANG_BERJALAN';
      } else {
        status = 'TERENCANA';
      }
    }

    if (data.id) {
      const { data: existing, error: findError } = await supabase
        .from('rebo_budget_items')
        .select('*')
        .eq('id', data.id)
        .maybeSingle();

      if (findError) {
        return { success: false, error: findError.message };
      }
      if (!existing) {
        return { success: false, error: 'Data anggaran tidak ditemukan' };
      }

      const payload = {
        kode_mak: data.kode_mak.trim(),
        nama_kegiatan: data.nama_kegiatan.trim(),
        pilar_id: Number(data.pilar_id),
        pagu_anggaran_rp: pagu,
        realisasi_anggaran_rp: realisasi,
        sisa_anggaran_rp: sisa,
        persentase_penyerapan: persentase,
        status_pelaksanaan: status,
        tanggal_kegiatan:
          data.tanggal_kegiatan || new Date().toISOString().split('T')[0],
        no_spj_atau_bukti: data.no_spj_atau_bukti?.trim() || '-',
        keterangan: data.keterangan?.trim() || '',
        penanggung_jawab:
          data.penanggung_jawab?.trim() || 'Tim Kerja ZI BPS Sitaro',
        tahun: data.tahun || existing.tahun || 2026
      };

      const { data: updated, error: updateError } = await supabase
        .from('rebo_budget_items')
        .update(payload)
        .eq('id', data.id)
        .select('*')
        .single();

      if (updateError) {
        return { success: false, error: updateError.message };
      }

      revalidatePath('/rebo/budget');
      return { success: true, item: mapRowToBudgetItem(updated) };
    } else {
      const { data: existingIds, error: listErr } = await supabase
        .from('rebo_budget_items')
        .select('id');

      if (listErr) {
        return { success: false, error: listErr.message };
      }

      const maxNum = (existingIds || []).reduce((max, row) => {
        const match = String(row.id).match(/(\d+)$/);
        const num = match ? parseInt(match[1], 10) : 0;
        return num > max ? num : max;
      }, 0);
      const tahun = data.tahun || 2026;
      const newId = `ZI-BDG-${tahun}-${String(maxNum + 1).padStart(3, '0')}`;

      const newItem: ItemAnggaranZI = {
        id: newId,
        kode_mak: data.kode_mak.trim(),
        nama_kegiatan: data.nama_kegiatan.trim(),
        pilar_id: Number(data.pilar_id),
        pagu_anggaran_rp: pagu,
        realisasi_anggaran_rp: realisasi,
        sisa_anggaran_rp: sisa,
        persentase_penyerapan: persentase,
        status_pelaksanaan: status,
        tanggal_kegiatan:
          data.tanggal_kegiatan || new Date().toISOString().split('T')[0],
        no_spj_atau_bukti: data.no_spj_atau_bukti?.trim() || '-',
        keterangan: data.keterangan?.trim() || '',
        penanggung_jawab:
          data.penanggung_jawab?.trim() || 'Tim Kerja ZI BPS Sitaro',
        tahun
      };

      const { data: inserted, error: insertError } = await supabase
        .from('rebo_budget_items')
        .insert(newItem)
        .select('*')
        .single();

      if (insertError) {
        return { success: false, error: insertError.message };
      }

      revalidatePath('/rebo/budget');
      return { success: true, item: mapRowToBudgetItem(inserted) };
    }
  } catch (error: any) {
    console.error('Error in saveBudgetItemAction:', error);
    return {
      success: false,
      error: error?.message || 'Gagal menyimpan data anggaran ZI'
    };
  }
}

/**
 * 3. Menghapus Item Anggaran ZI
 */
export async function deleteBudgetItemAction(id: string): Promise<{
  success: boolean;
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
    const { data: deleted, error } = await supabase
      .from('rebo_budget_items')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      return { success: false, error: error.message };
    }

    if (!deleted || deleted.length === 0) {
      return { success: false, error: 'Data anggaran tidak ditemukan' };
    }

    revalidatePath('/rebo/budget');
    return { success: true };
  } catch (error: any) {
    console.error('Error in deleteBudgetItemAction:', error);
    return {
      success: false,
      error: error?.message || 'Gagal menghapus item anggaran'
    };
  }
}

/**
 * 4. Mereset ke Default Mock Data
 */
export async function resetBudgetToDefaultAction(): Promise<{
  success: boolean;
  data: ItemAnggaranZI[];
  summary: BudgetSummary;
  error?: string;
}> {
  try {
    const guard = await requireRole(['admin']);
    if (!guard.ok) {
      return {
        success: false,
        data: [],
        summary: calculateBudgetSummary([]),
        error: guard.error
      };
    }

    const supabase = await createClient();
    const { error: deleteError } = await supabase
      .from('rebo_budget_items')
      .delete()
      .neq('id', '');

    if (deleteError) {
      return {
        success: false,
        data: [],
        summary: calculateBudgetSummary([]),
        error: deleteError.message
      };
    }

    const seedPayload = DEFAULT_MOCK_BUDGET_ITEMS.map((item) => ({
      ...item,
      tahun: item.tahun || 2026,
      penanggung_jawab: item.penanggung_jawab || 'Tim Kerja ZI BPS Sitaro'
    }));

    const { data: inserted, error: insertError } = await supabase
      .from('rebo_budget_items')
      .insert(seedPayload)
      .select('*')
      .order('id', { ascending: true });

    if (insertError) {
      return {
        success: false,
        data: [],
        summary: calculateBudgetSummary([]),
        error: insertError.message
      };
    }

    const items = (inserted || []).map(mapRowToBudgetItem);
    revalidatePath('/rebo/budget');
    return {
      success: true,
      data: items,
      summary: calculateBudgetSummary(items)
    };
  } catch (error: any) {
    console.error('Error in resetBudgetToDefaultAction:', error);
    return {
      success: false,
      data: [],
      summary: calculateBudgetSummary([]),
      error: error?.message || 'Gagal mereset data anggaran'
    };
  }
}
