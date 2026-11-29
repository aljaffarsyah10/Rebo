/* eslint-disable no-console */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireRole } from '@/lib/auth/server-guard';
import {
  DisiplinASNSummary,
  CatatanDisiplinItem,
  KategoriDisiplin,
  DEFAULT_MOCK_DISIPLIN_SUMMARY,
  DEFAULT_MOCK_CATATAN_DISIPLIN,
  validateDisiplinNihil
} from '@/lib/compliance/disiplin-types';

function mapRowToSummary(row: Record<string, any>): DisiplinASNSummary {
  return {
    tahun: Number(row.tahun),
    total_asn: Number(row.total_asn) || 0,
    hukuman_ringan_count: Number(row.hukuman_ringan_count) || 0,
    hukuman_sedang_count: Number(row.hukuman_sedang_count) || 0,
    hukuman_berat_count: Number(row.hukuman_berat_count) || 0,
    pelanggaran_kode_etik_count: Number(row.pelanggaran_kode_etik_count) || 0,
    status_nihil_hukuman_sedang_berat: Boolean(
      row.status_nihil_hukuman_sedang_berat
    ),
    persentase_kepatuhan_presensi:
      Number(row.persentase_kepatuhan_presensi) || 0,
    nomor_surat_keterangan_nihil: String(
      row.nomor_surat_keterangan_nihil || ''
    ),
    tanggal_surat_keterangan: String(row.tanggal_surat_keterangan || ''),
    pejabat_penandatangan: String(row.pejabat_penandatangan || ''),
    jabatan_penandatangan: String(row.jabatan_penandatangan || ''),
    nip_penandatangan: String(row.nip_penandatangan || ''),
    file_sk_nihil_url: row.file_sk_nihil_url
      ? String(row.file_sk_nihil_url)
      : undefined,
    catatan_audit: String(row.catatan_audit || ''),
    updated_at: row.updated_at ? String(row.updated_at) : undefined
  };
}

function mapRowToCatatan(row: Record<string, any>): CatatanDisiplinItem {
  return {
    id: String(row.id),
    tanggal: String(row.tanggal),
    kategori: row.kategori as KategoriDisiplin,
    judul: String(row.judul),
    deskripsi: String(row.deskripsi || ''),
    tindak_lanjut: String(row.tindak_lanjut || ''),
    nomor_dokumen: String(row.nomor_dokumen || ''),
    lampiran_url: row.lampiran_url ? String(row.lampiran_url) : undefined
  };
}

async function fetchOrSeedSummary(tahun: number): Promise<DisiplinASNSummary> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('rebo_disiplin_summary')
    .select('*')
    .eq('tahun', tahun)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    const seedPayload: DisiplinASNSummary = {
      ...DEFAULT_MOCK_DISIPLIN_SUMMARY,
      tahun,
      updated_at: new Date().toISOString()
    };

    const { data: seeded, error: seedError } = await supabase
      .from('rebo_disiplin_summary')
      .upsert(seedPayload, { onConflict: 'tahun' })
      .select('*')
      .single();

    if (seedError) {
      throw new Error(seedError.message);
    }

    return mapRowToSummary(seeded);
  }

  return mapRowToSummary(data);
}

async function fetchOrSeedCatatan(): Promise<CatatanDisiplinItem[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('rebo_disiplin_pembinaan')
    .select('*')
    .order('created_at', { ascending: false })
    .order('tanggal', { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    const { data: seeded, error: seedError } = await supabase
      .from('rebo_disiplin_pembinaan')
      .upsert(DEFAULT_MOCK_CATATAN_DISIPLIN, { onConflict: 'id' })
      .select('*')
      .order('created_at', { ascending: false })
      .order('tanggal', { ascending: false });

    if (seedError) {
      throw new Error(seedError.message);
    }

    return (seeded || []).map(mapRowToCatatan);
  }

  return data.map(mapRowToCatatan);
}

/**
 * 1. Mengambil Rekapitulasi Disiplin & Riwayat Pembinaan ASN
 */
export async function getDisiplinSummaryAction(tahun: number = 2026): Promise<{
  success: boolean;
  summary: DisiplinASNSummary;
  catatan: CatatanDisiplinItem[];
  validation: { isEligibleWBK: boolean; alasan: string };
  error?: string;
}> {
  const targetTahun = tahun || 2026;
  try {
    const [summary, catatan] = await Promise.all([
      fetchOrSeedSummary(targetTahun),
      fetchOrSeedCatatan()
    ]);

    const validation = validateDisiplinNihil(summary);

    return {
      success: true,
      summary,
      catatan,
      validation
    };
  } catch (err: any) {
    console.error('[Disiplin] Gagal mengambil data disiplin:', err);
    const fallbackSummary = {
      ...DEFAULT_MOCK_DISIPLIN_SUMMARY,
      tahun: targetTahun
    };
    return {
      success: false,
      summary: fallbackSummary,
      catatan: [],
      validation: validateDisiplinNihil(fallbackSummary),
      error: err?.message || 'Gagal mengambil data disiplin ASN'
    };
  }
}

/**
 * 2. Update Data Surat Keterangan Bebas Hukdis & Informasi Pejabat Penandatangan
 */
export async function saveDisiplinSummaryAction(
  data: Partial<DisiplinASNSummary>
): Promise<{
  success: boolean;
  summary?: DisiplinASNSummary;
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

    if (
      !data.nomor_surat_keterangan_nihil ||
      data.nomor_surat_keterangan_nihil.trim().length === 0
    ) {
      return {
        success: false,
        error: 'Nomor Surat Keterangan Nihil Hukdis wajib diisi.'
      };
    }

    if (
      !data.pejabat_penandatangan ||
      data.pejabat_penandatangan.trim().length === 0
    ) {
      return {
        success: false,
        error: 'Nama Pejabat Penandatangan wajib diisi.'
      };
    }

    const targetTahun = data.tahun || 2026;
    const current = await fetchOrSeedSummary(targetTahun);

    const hukumanSedang =
      data.hukuman_sedang_count ?? current.hukuman_sedang_count;
    const hukumanBerat =
      data.hukuman_berat_count ?? current.hukuman_berat_count;
    const isNihil = hukumanSedang === 0 && hukumanBerat === 0;

    const merged: DisiplinASNSummary = {
      ...current,
      ...data,
      tahun: targetTahun,
      status_nihil_hukuman_sedang_berat: isNihil,
      updated_at: new Date().toISOString()
    };

    const supabase = await createClient();
    const { data: saved, error } = await supabase
      .from('rebo_disiplin_summary')
      .upsert(merged, { onConflict: 'tahun' })
      .select('*')
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath('/rebo/compliance/disiplin');

    return {
      success: true,
      summary: mapRowToSummary(saved)
    };
  } catch (err: any) {
    console.error('[Disiplin] Gagal menyimpan data surat keterangan:', err);
    return {
      success: false,
      error: err?.message || 'Gagal menyimpan perubahan surat keterangan'
    };
  }
}

/**
 * 3. Menambah Riwayat Kegiatan Pembinaan Kode Etik & Disiplin ASN
 */
export async function addCatatanPembinaanAction(
  data: Omit<CatatanDisiplinItem, 'id'>
): Promise<{
  success: boolean;
  item?: CatatanDisiplinItem;
  catatan?: CatatanDisiplinItem[];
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

    if (!data.judul || data.judul.trim().length === 0) {
      return {
        success: false,
        error: 'Judul kegiatan pembinaan disiplin wajib diisi.'
      };
    }

    if (!data.tanggal) {
      return {
        success: false,
        error: 'Tanggal pelaksanaan kegiatan wajib diisi.'
      };
    }

    if (!data.nomor_dokumen || data.nomor_dokumen.trim().length === 0) {
      return {
        success: false,
        error: 'Nomor dokumen / notula / surat tugas wajib diisi.'
      };
    }

    const newItem: CatatanDisiplinItem = {
      id: `disp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      tanggal: data.tanggal,
      kategori: data.kategori || 'PEMBINAAN_APEL',
      judul: data.judul.trim(),
      deskripsi: data.deskripsi?.trim() || '',
      tindak_lanjut: data.tindak_lanjut?.trim() || '',
      nomor_dokumen: data.nomor_dokumen.trim(),
      lampiran_url: data.lampiran_url?.trim() || ''
    };

    const supabase = await createClient();
    const { data: inserted, error: insertError } = await supabase
      .from('rebo_disiplin_pembinaan')
      .insert(newItem)
      .select('*')
      .single();

    if (insertError) {
      return { success: false, error: insertError.message };
    }

    const catatan = await fetchOrSeedCatatan();
    revalidatePath('/rebo/compliance/disiplin');

    return {
      success: true,
      item: mapRowToCatatan(inserted),
      catatan
    };
  } catch (err: any) {
    console.error('[Disiplin] Gagal menambahkan catatan pembinaan:', err);
    return {
      success: false,
      error: err?.message || 'Gagal menambahkan catatan pembinaan disiplin'
    };
  }
}
