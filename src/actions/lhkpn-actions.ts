/* eslint-disable no-console */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { requireAuthUser, requireRole } from '@/lib/auth/server-guard';
import {
  sendWhatsAppMessage,
  createWhatsAppDeepLink
} from '@/lib/notifications/whatsapp';
import {
  LHKPNReport,
  LHKPNSummary,
  SubmitBuktiLaporInput,
  TipeLaporanHarta,
  StatusKepatuhanLHKPN,
  DEFAULT_MOCK_LHKPN_REPORTS,
  calculateLHKPNSummary,
  calculateDaysUntilDeadline,
  formatLHKPNReminderWAMessage
} from '@/lib/compliance/lhkpn-types';

function mapRowToLHKPNReport(row: Record<string, any>): LHKPNReport {
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    nama_pegawai: String(row.nama_pegawai),
    nip: String(row.nip),
    jabatan: String(row.jabatan),
    tipe_laporan: row.tipe_laporan as TipeLaporanHarta,
    tahun_pelaporan: Number(row.tahun_pelaporan) || 2026,
    status: row.status as StatusKepatuhanLHKPN,
    tanggal_lapor: row.tanggal_lapor ? String(row.tanggal_lapor) : undefined,
    nomor_tanda_terima: row.nomor_tanda_terima
      ? String(row.nomor_tanda_terima)
      : undefined,
    bukti_tanda_terima_url: row.bukti_tanda_terima_url
      ? String(row.bukti_tanda_terima_url)
      : undefined,
    no_whatsapp: String(row.no_whatsapp || ''),
    reminder_count: Number(row.reminder_count) || 0,
    last_reminder_sent_at: row.last_reminder_sent_at
      ? String(row.last_reminder_sent_at)
      : undefined,
    catatan_verifikasi: row.catatan_verifikasi
      ? String(row.catatan_verifikasi)
      : undefined,
    verified_at: row.verified_at ? String(row.verified_at) : undefined,
    verified_by: row.verified_by ? String(row.verified_by) : undefined
  };
}

async function fetchOrSeedLHKPN(): Promise<LHKPNReport[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('rebo_lhkpn_records')
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    const { data: seeded, error: seedError } = await supabase
      .from('rebo_lhkpn_records')
      .upsert(DEFAULT_MOCK_LHKPN_REPORTS, { onConflict: 'id' })
      .select('*')
      .order('id', { ascending: true });

    if (seedError) {
      throw new Error(seedError.message);
    }

    return (seeded || []).map(mapRowToLHKPNReport);
  }

  return data.map(mapRowToLHKPNReport);
}

/**
 * 1. Mengambil Rekapitulasi & Daftar Kepatuhan e-LHKPN & e-LHKASN
 */
export async function getLHKPNComplianceListAction(
  tahun: number = 2026
): Promise<{
  success: boolean;
  data: LHKPNReport[];
  summary: LHKPNSummary;
  error?: string;
}> {
  try {
    const store = await fetchOrSeedLHKPN();
    const filtered = store.filter((r) => r.tahun_pelaporan === tahun);
    const summary = calculateLHKPNSummary(filtered, tahun);

    return {
      success: true,
      data: filtered,
      summary
    };
  } catch (err: any) {
    console.error('[LHKPN] Gagal mengambil data kepatuhan:', err);
    return {
      success: false,
      data: [],
      summary: calculateLHKPNSummary([], tahun),
      error: err?.message || 'Gagal mengambil data kepatuhan'
    };
  }
}

/**
 * 2. Form Mandiri Pegawai: Submit Bukti Nomor & Tautan Tanda Terima e-LHKPN/e-LHKASN
 */
export async function submitBuktiLaporAction(
  data: SubmitBuktiLaporInput
): Promise<{
  success: boolean;
  data?: LHKPNReport;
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

    if (!data.nomor_tanda_terima || data.nomor_tanda_terima.trim().length < 5) {
      return {
        success: false,
        error: 'Nomor tanda terima elektronik wajib diisi minimal 5 karakter.'
      };
    }

    if (!data.tanggal_lapor) {
      return {
        success: false,
        error: 'Tanggal pelaporan wajib dipilih.'
      };
    }

    const store = await fetchOrSeedLHKPN();
    let existing: LHKPNReport | undefined;

    if (data.id) {
      existing = store.find((r) => r.id === data.id);
    } else if (data.nip) {
      existing = store.find((r) => r.nip === data.nip);
    } else if (data.nama_pegawai) {
      existing = store.find(
        (r) => r.nama_pegawai.toLowerCase() === data.nama_pegawai?.toLowerCase()
      );
    }

    if (!existing) {
      return {
        success: false,
        error: 'Pegawai tidak ditemukan dalam daftar wajib lapor BPS Sitaro.'
      };
    }

    const supabase = await createClient();
    const { data: updated, error: updateError } = await supabase
      .from('rebo_lhkpn_records')
      .update({
        status: 'PROSES_VERIFIKASI',
        tanggal_lapor: data.tanggal_lapor,
        nomor_tanda_terima: data.nomor_tanda_terima.trim(),
        bukti_tanda_terima_url:
          data.bukti_tanda_terima_url?.trim() ||
          existing.bukti_tanda_terima_url ||
          null,
        catatan_verifikasi:
          data.catatan_tambahan?.trim() ||
          'Bukti baru saja diunggah pegawai. Menunggu verifikasi Subbagian Umum / Tim Kepatuhan.',
        tipe_laporan: data.tipe_laporan || existing.tipe_laporan
      })
      .eq('id', existing.id)
      .select('*')
      .single();

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    revalidatePath('/rebo/compliance/lhkpn');

    return {
      success: true,
      data: mapRowToLHKPNReport(updated)
    };
  } catch (err: any) {
    console.error('[LHKPN] Gagal submit bukti lapor:', err);
    return {
      success: false,
      error: err?.message || 'Terjadi kesalahan sistem saat menyimpan bukti'
    };
  }
}

/**
 * 3. Verifikasi Bukti Lapor oleh Kasubbag Umum / Admin Kepatuhan
 */
export async function verifyBuktiLaporAction(
  id: string,
  isApproved: boolean,
  catatan?: string
): Promise<{
  success: boolean;
  data?: LHKPNReport;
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
    const { data: existingRow, error: findError } = await supabase
      .from('rebo_lhkpn_records')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (findError) {
      return { success: false, error: findError.message };
    }
    if (!existingRow) {
      return { success: false, error: 'Data laporan tidak ditemukan.' };
    }

    const existing = mapRowToLHKPNReport(existingRow);
    const nowIso = new Date().toISOString();

    const { data: updated, error: updateError } = await supabase
      .from('rebo_lhkpn_records')
      .update({
        status: isApproved ? 'SUDAH_LAPOR' : 'BELUM_LAPOR',
        catatan_verifikasi:
          catatan?.trim() ||
          (isApproved
            ? 'Bukti tanda terima telah diverifikasi absah & sesuai ketentuan.'
            : 'Bukti tanda terima ditolak. Mohon unggah ulang bukti yang valid.'),
        verified_at: isApproved ? nowIso : null,
        verified_by: isApproved
          ? 'Kasubbag Umum & Tim Kepatuhan'
          : existing.verified_by || null
      })
      .eq('id', id)
      .select('*')
      .single();

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    revalidatePath('/rebo/compliance/lhkpn');

    return {
      success: true,
      data: mapRowToLHKPNReport(updated)
    };
  } catch (err: any) {
    console.error('[LHKPN] Gagal verifikasi laporan:', err);
    return {
      success: false,
      error:
        err?.message || 'Terjadi kesalahan sistem saat memverifikasi laporan'
    };
  }
}

/**
 * 4. Mengirim Pesan Pengingat WhatsApp Personal ke Pegawai
 */
export async function sendLHKPNWAReminderAction(reportId: string): Promise<{
  success: boolean;
  message?: string;
  deepLink?: string;
  reminderCount?: number;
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
    const { data: existingRow, error: findError } = await supabase
      .from('rebo_lhkpn_records')
      .select('*')
      .eq('id', reportId)
      .maybeSingle();

    if (findError) {
      return { success: false, error: findError.message };
    }
    if (!existingRow) {
      return { success: false, error: 'Pegawai tidak ditemukan.' };
    }

    const report = mapRowToLHKPNReport(existingRow);
    const daysUntilDeadline = calculateDaysUntilDeadline(
      report.tahun_pelaporan
    );
    const message = formatLHKPNReminderWAMessage(report, daysUntilDeadline);
    const deepLink = createWhatsAppDeepLink(report.no_whatsapp, message);

    const sendResult = await sendWhatsAppMessage({
      phone: report.no_whatsapp,
      message
    });

    const newReminderCount = (report.reminder_count || 0) + 1;
    const { error: updateError } = await supabase
      .from('rebo_lhkpn_records')
      .update({
        reminder_count: newReminderCount,
        last_reminder_sent_at: new Date().toISOString()
      })
      .eq('id', reportId);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    revalidatePath('/rebo/compliance/lhkpn');

    return {
      success: true,
      message: sendResult.success
        ? `Pengingat WhatsApp berhasil dikirim ke ${report.nama_pegawai} (${report.no_whatsapp}).`
        : `Pengingat disiapkan. Gunakan tautan deep link WhatsApp jika gateway tidak aktif.`,
      deepLink,
      reminderCount: newReminderCount
    };
  } catch (err: any) {
    console.error('[LHKPN] Gagal mengirim pengingat WhatsApp:', err);
    return {
      success: false,
      error: err?.message || 'Gagal mengirim pengingat WhatsApp'
    };
  }
}

/**
 * 5. 1-Klik Mengirim Pengingat Serentak (Broadcast) ke Seluruh Pegawai yang Belum Lapor
 */
export async function broadcastLHKPNRemindersAction(
  tahun: number = 2026
): Promise<{
  success: boolean;
  totalTarget: number;
  totalSent: number;
  totalFailed: number;
  recipients: string[];
  error?: string;
}> {
  try {
    const guard = await requireRole(['admin', 'tpi']);
    if (!guard.ok) {
      return {
        success: false,
        totalTarget: 0,
        totalSent: 0,
        totalFailed: 0,
        recipients: [],
        error: guard.error
      };
    }

    const store = await fetchOrSeedLHKPN();
    const pendingReports = store.filter(
      (r) => r.tahun_pelaporan === tahun && r.status !== 'SUDAH_LAPOR'
    );

    if (pendingReports.length === 0) {
      return {
        success: true,
        totalTarget: 0,
        totalSent: 0,
        totalFailed: 0,
        recipients: []
      };
    }

    const supabase = await createClient();
    const daysUntilDeadline = calculateDaysUntilDeadline(tahun);
    const sentNames: string[] = [];
    let sentCount = 0;
    let failedCount = 0;

    for (const report of pendingReports) {
      const message = formatLHKPNReminderWAMessage(report, daysUntilDeadline);
      const res = await sendWhatsAppMessage({
        phone: report.no_whatsapp,
        message
      });

      const { error: updateError } = await supabase
        .from('rebo_lhkpn_records')
        .update({
          reminder_count: (report.reminder_count || 0) + 1,
          last_reminder_sent_at: new Date().toISOString()
        })
        .eq('id', report.id);

      if (updateError) {
        console.error(
          `[LHKPN] Gagal update reminder_count untuk ${report.id}:`,
          updateError
        );
      }

      if (res.success) {
        sentCount++;
      } else {
        failedCount++;
      }
      sentNames.push(report.nama_pegawai);
    }

    revalidatePath('/rebo/compliance/lhkpn');

    return {
      success: true,
      totalTarget: pendingReports.length,
      totalSent: sentCount,
      totalFailed: failedCount,
      recipients: sentNames
    };
  } catch (err: any) {
    console.error('[LHKPN] Gagal broadcast pengingat:', err);
    return {
      success: false,
      totalTarget: 0,
      totalSent: 0,
      totalFailed: 0,
      recipients: [],
      error: err?.message || 'Gagal menyiarkan pengingat WhatsApp'
    };
  }
}
