import { Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText,
  ArrowRight,
  Kanban,
  FileSpreadsheet,
  TrendingUp,
  ChevronRight,
  Download,
  Milestone,
  Calendar,
  Sparkles,
  Tv
} from 'lucide-react';
import Link from 'next/link';
import { PengumumanBanner } from '@/components/rebo/pengumuman-banner';
import { LeaderboardSummaryWidget } from '@/components/rebo/leaderboard-summary-widget';
import { PaperlessSummaryWidget } from '@/components/rebo/paperless-summary-widget';
import { OverviewWidgetSkeleton } from '@/components/rebo/rebo-skeletons';

export const dynamic = 'force-dynamic';

const TAHAPAN_LIST = [
  {
    id: 1,
    no: 'Tahap 1',
    title: 'Pencanangan & Tim Kerja',
    period: 'Jan - Feb',
    desc: 'SK Tim Kerja, Sosialisasi, dan Pakta Integritas seluruh pegawai.',
    start: 0,
    end: 1,
    actionText: 'Kelola Tim Kerja',
    actionUrl: '/rebo/admin/kontak'
  },
  {
    id: 2,
    no: 'Tahap 2',
    title: 'Rencana Aksi & Eviden REBO',
    period: 'Mar - Mei',
    desc: 'Input bukti dukung 6 pilar, QA Check 5 Dokumen, dan Health Guard GDrive.',
    start: 2,
    end: 4,
    actionText: 'Input Bukti LKE',
    actionUrl: '/rebo/formRB/area'
  },
  {
    id: 3,
    no: 'Tahap 3',
    title: 'Penilaian Mandiri & Reviu TPI',
    period: 'Jun - Jul',
    desc: 'Dual-Scoring, reviu berjenjang internal, dan perbaikan catatan Kanban.',
    start: 5,
    end: 6,
    actionText: 'Buka Kanban Reviu',
    actionUrl: '/rebo/kanban'
  },
  {
    id: 4,
    no: 'Tahap 4',
    title: 'Sinkronisasi ZIAPP & Desk TPN',
    period: 'Agu - Sep',
    desc: 'Auto-fill ZIAPP via ekstensi, Showcase Inovasi PST, dan Survei IKM/IPAK.',
    start: 7,
    end: 8,
    actionText: 'Showcase Inovasi',
    actionUrl: '/rebo/inovasi'
  },
  {
    id: 5,
    no: 'Tahap 5',
    title: 'Verifikasi Lapangan & WBK',
    period: 'Okt - Nov',
    desc: 'Mystery shopping sarpras PST Sitaro dan pengumuman resmi predikat WBK.',
    start: 9,
    end: 10,
    actionText: 'Arsip Dokumen',
    actionUrl: '/rebo/arsip'
  }
];

const BULAN_LIST = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

export default function Overview() {
  const now = new Date();
  const currentTime = now.getHours();
  const greeting =
    currentTime < 11
      ? 'Selamat Pagi'
      : currentTime < 15
        ? 'Selamat Siang'
        : currentTime < 18
          ? 'Selamat Sore'
          : 'Selamat Malam';

  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const namaBulanAktif = BULAN_LIST[currentMonth];

  const activeStage =
    TAHAPAN_LIST.find(
      (t) => currentMonth >= t.start && currentMonth <= t.end
    ) || (currentMonth > 10 ? TAHAPAN_LIST[4] : TAHAPAN_LIST[0]);

  const cyclePercent = Math.min(
    100,
    Math.max(8, Math.round(((currentMonth + 1) / 12) * 100))
  );

  return (
    <>
      <div className='mx-auto max-w-7xl space-y-5 p-4 md:p-6'>
        {/* Hero Header Ringkas & Fokus Aksi */}
        <div className='rounded-2xl border border-blue-200/60 bg-gradient-to-br from-blue-50/80 via-indigo-50/50 to-white p-5 shadow-xs md:p-6 dark:border-slate-800 dark:from-slate-900/90 dark:via-slate-900/70 dark:to-slate-900'>
          <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
            <div className='space-y-2'>
              <div className='flex flex-wrap items-center gap-2'>
                <Badge
                  variant='outline'
                  className='border-blue-300/60 bg-blue-100/60 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:border-blue-700/60 dark:bg-blue-950/50 dark:text-blue-300'
                >
                  {greeting} 👋
                </Badge>
                <Badge
                  variant='outline'
                  className='border-emerald-300/60 bg-emerald-50/80 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300'
                >
                  <Calendar className='mr-1 h-3 w-3' />
                  {namaBulanAktif} {currentYear}
                </Badge>
                <Link href='/rebo/command-center'>
                  <Button
                    size='sm'
                    variant='ghost'
                    className='h-6 gap-1 rounded-full px-2 text-[11px] font-medium text-purple-700 hover:bg-purple-100/70 dark:text-purple-300 dark:hover:bg-purple-950/50'
                  >
                    <Tv className='h-3 w-3' />
                    <span>Mode TV</span>
                  </Button>
                </Link>
              </div>

              <h1 className='text-2xl font-bold tracking-tight text-slate-900 md:text-3xl dark:text-slate-100'>
                Beranda Kerja REBO V2
              </h1>
              <p className='max-w-2xl text-xs text-slate-600 md:text-sm dark:text-slate-400'>
                Fokus utama: lengkapi bukti dukung 6 pilar LKE, pantau capaian
                nilai, dan selesaikan tindak lanjut revisi menuju WBK/WBBM BPS
                Sitaro.
              </p>
            </div>

            <div className='flex flex-wrap items-center gap-2.5'>
              <Link href='/rebo/formRB/area'>
                <Button
                  size='sm'
                  className='h-9 gap-1.5 bg-blue-600 px-4 text-xs font-semibold text-white shadow-xs hover:bg-blue-700'
                >
                  <FileText className='h-3.5 w-3.5' />
                  <span>Input Bukti Dukung</span>
                  <ArrowRight className='h-3.5 w-3.5' />
                </Button>
              </Link>
              <Link href='/rebo/monitoring'>
                <Button
                  size='sm'
                  variant='outline'
                  className='h-9 gap-1.5 border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                >
                  <TrendingUp className='h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400' />
                  <span>Monitoring Nilai</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Fokus Tahap Aktif Saat Ini (Ringkas 1 Kartu) */}
        <Card className='border-slate-200/80 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900/70'>
          <CardContent className='flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5'>
            <div className='space-y-1.5'>
              <div className='flex flex-wrap items-center gap-2'>
                <span className='inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'>
                  <Sparkles className='h-3 w-3' />
                  Fokus Sekarang: {activeStage.no} ({activeStage.period})
                </span>
                <span className='text-xs font-medium text-slate-500 dark:text-slate-400'>
                  Progres Siklus {cyclePercent}%
                </span>
              </div>
              <h2 className='text-sm font-bold text-slate-900 md:text-base dark:text-slate-100'>
                {activeStage.title}
              </h2>
              <p className='text-xs text-slate-600 dark:text-slate-400'>
                {activeStage.desc}
              </p>
            </div>

            <div className='flex shrink-0 flex-wrap items-center gap-2'>
              <Link href={activeStage.actionUrl}>
                <Button
                  size='sm'
                  className='h-8 gap-1.5 bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-blue-600 dark:hover:bg-blue-700'
                >
                  <span>{activeStage.actionText}</span>
                  <ArrowRight className='h-3.5 w-3.5' />
                </Button>
              </Link>
              <Link href='/rebo/informasi?tab=roadmap'>
                <Button
                  size='sm'
                  variant='ghost'
                  className='h-8 gap-1 text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                >
                  <Milestone className='h-3.5 w-3.5' />
                  <span>Roadmap</span>
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Aksi Cepat Utama (4 Kartu Fokus) */}
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
          <Link href='/rebo/formRB/area' className='group block'>
            <Card className='h-full border-slate-200/80 bg-white transition-all hover:border-blue-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-blue-800'>
              <CardContent className='flex items-center justify-between p-4'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-100/80 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'>
                    <FileText className='h-4 w-4' />
                  </div>
                  <div>
                    <div className='text-xs font-bold text-slate-900 dark:text-slate-100'>
                      Input Bukti Dukung
                    </div>
                    <div className='text-[11px] text-slate-500 dark:text-slate-400'>
                      Isi LKE &amp; Tautan GDrive
                    </div>
                  </div>
                </div>
                <ChevronRight className='h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600' />
              </CardContent>
            </Card>
          </Link>

          <Link href='/rebo/monitoring' className='group block'>
            <Card className='h-full border-slate-200/80 bg-white transition-all hover:border-emerald-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-emerald-800'>
              <CardContent className='flex items-center justify-between p-4'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100/80 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'>
                    <TrendingUp className='h-4 w-4' />
                  </div>
                  <div>
                    <div className='text-xs font-bold text-slate-900 dark:text-slate-100'>
                      Monitoring Capaian
                    </div>
                    <div className='text-[11px] text-slate-500 dark:text-slate-400'>
                      Skor Usulan vs Verifikasi
                    </div>
                  </div>
                </div>
                <ChevronRight className='h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-emerald-600' />
              </CardContent>
            </Card>
          </Link>

          <Link href='/rebo/kanban' className='group block'>
            <Card className='h-full border-slate-200/80 bg-white transition-all hover:border-amber-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-amber-800'>
              <CardContent className='flex items-center justify-between p-4'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100/80 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'>
                    <Kanban className='h-4 w-4' />
                  </div>
                  <div>
                    <div className='text-xs font-bold text-slate-900 dark:text-slate-100'>
                      Kanban Revisi
                    </div>
                    <div className='text-[11px] text-slate-500 dark:text-slate-400'>
                      Tindak Lanjut Catatan TPI
                    </div>
                  </div>
                </div>
                <ChevronRight className='h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-600' />
              </CardContent>
            </Card>
          </Link>

          <a
            href='/api/export/lke'
            target='_blank'
            rel='noopener noreferrer'
            className='group block'
          >
            <Card className='h-full border-slate-200/80 bg-white transition-all hover:border-slate-300 hover:shadow-xs dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700'>
              <CardContent className='flex items-center justify-between p-4'>
                <div className='flex items-center gap-3'>
                  <div className='flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'>
                    <FileSpreadsheet className='h-4 w-4' />
                  </div>
                  <div>
                    <div className='text-xs font-bold text-slate-900 dark:text-slate-100'>
                      Unduh Excel LKE
                    </div>
                    <div className='text-[11px] text-slate-500 dark:text-slate-400'>
                      Format Resmi KemenPAN-RB
                    </div>
                  </div>
                </div>
                <Download className='h-4 w-4 text-slate-400 transition-transform group-hover:translate-y-0.5 group-hover:text-slate-700 dark:group-hover:text-slate-200' />
              </CardContent>
            </Card>
          </a>
        </div>

        {/* Ringkasan Klasemen Pilar & Dampak Paperless */}
        <Suspense fallback={<OverviewWidgetSkeleton />}>
          <LeaderboardSummaryWidget />
        </Suspense>

        <Suspense fallback={<OverviewWidgetSkeleton />}>
          <PaperlessSummaryWidget />
        </Suspense>
      </div>

      {/* Widget Mengambang Pengumuman & Arahan Pimpinan */}
      <PengumumanBanner />
    </>
  );
}
