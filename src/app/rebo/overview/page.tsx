import { Suspense } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  FileText,
  Building2,
  Target,
  ArrowRight,
  Kanban,
  FileSpreadsheet,
  FolderSync,
  RefreshCw,
  TrendingUp,
  Layers,
  BookOpen,
  Lock,
  Activity,
  CheckCircle2,
  MessageSquare,
  ChevronRight,
  Download,
  Milestone,
  Calendar,
  Tv
} from 'lucide-react';
import Link from 'next/link';
import { PengumumanBanner } from '@/components/rebo/pengumuman-banner';
import { LeaderboardSummaryWidget } from '@/components/rebo/leaderboard-summary-widget';
import { PaperlessSummaryWidget } from '@/components/rebo/paperless-summary-widget';
import { OverviewWidgetSkeleton } from '@/components/rebo/rebo-skeletons';

export const dynamic = 'force-dynamic';

export default function Overview() {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const bulanList = [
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
  const namaBulanAktif = bulanList[currentMonth];

  const tahapanList = [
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

  const activeStage =
    tahapanList.find((t) => currentMonth >= t.start && currentMonth <= t.end) ||
    (currentMonth > 10 ? tahapanList[4] : tahapanList[0]);
  const cyclePercent = Math.min(
    100,
    Math.max(8, Math.round(((currentMonth + 1) / 12) * 100))
  );

  return (
    <>
      <div className='mx-auto max-w-[1440px] space-y-8 p-4 md:p-8'>
        {/* Header & Ringkasan Platform */}
        <section className='rounded-2xl border border-neutral-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)] md:p-8 dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none'>
          <div className='space-y-6'>
            <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
              <div className='space-y-2'>
                <div className='flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                  <span className='font-mono tabular-nums'>
                    {namaBulanAktif} {currentYear}
                  </span>
                  <span aria-hidden='true'>·</span>
                  <span>REBO V2.0</span>
                  <span aria-hidden='true'>·</span>
                  <span>BPS Kabupaten Kepulauan Sitaro</span>
                </div>

                <h1 className='text-2xl font-semibold tracking-[-0.02em] text-neutral-900 md:text-3xl dark:text-[#ededed]'>
                  Beranda Evaluasi Zona Integritas
                </h1>

                <p className='max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  Pengumpulan, pengelolaan, dan validasi berjenjang bukti dukung
                  Reformasi Birokrasi menuju predikat WBK dan WBBM.
                </p>
              </div>

              <div className='flex shrink-0 flex-wrap items-center gap-2'>
                <Link href='/rebo/formRB/area'>
                  <Button
                    size='sm'
                    className='h-9 gap-2 rounded-lg bg-blue-700 px-4 text-xs font-medium text-white transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-blue-800 active:scale-[0.98] dark:bg-[#ededed] dark:text-[#141415] dark:hover:bg-white'
                  >
                    <span>Input Bukti Dukung</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
                <Link href='/rebo/command-center'>
                  <Button
                    size='sm'
                    variant='outline'
                    className='h-9 gap-2 rounded-lg border-neutral-200 bg-neutral-50 px-3 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 active:scale-[0.98] dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                  >
                    <Tv
                      className='h-4 w-4 text-neutral-500 dark:text-[#a1a1a6]'
                      strokeWidth={1.5}
                    />
                    <span>Mode TV</span>
                  </Button>
                </Link>
              </div>
            </div>

            {/* 4 Metrik Kunci (Numbers & Labels Only) */}
            <div className='grid grid-cols-2 gap-3 border-t border-neutral-200/80 pt-6 sm:grid-cols-4 dark:border-white/[0.08]'>
              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-neutral-500 dark:text-[#85858b]'>
                  <Layers className='h-4 w-4' strokeWidth={1.5} />
                  <span className='text-xs font-medium'>Struktur LKE</span>
                </div>
                <p className='mt-2 text-lg font-medium text-neutral-900 tabular-nums dark:text-[#ededed]'>
                  6 Pilar ZI
                </p>
                <p className='mt-1 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                  Pemenuhan &amp; Reform
                </p>
              </div>

              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-neutral-500 dark:text-[#85858b]'>
                  <Target className='h-4 w-4' strokeWidth={1.5} />
                  <span className='text-xs font-medium'>Target Predikat</span>
                </div>
                <p className='mt-2 text-lg font-medium text-neutral-900 tabular-nums dark:text-[#ededed]'>
                  WBK &ge; 75.00
                </p>
                <p className='mt-1 text-xs text-neutral-500 tabular-nums dark:text-[#a1a1a6]'>
                  WBBM &ge; 85.00
                </p>
              </div>

              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-neutral-500 dark:text-[#85858b]'>
                  <FolderSync className='h-4 w-4' strokeWidth={1.5} />
                  <span className='text-xs font-medium'>Folder GDrive</span>
                </div>
                <p className='mt-2 text-lg font-medium text-neutral-900 tabular-nums dark:text-[#ededed]'>
                  1 Indikator
                </p>
                <p className='mt-1 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                  1 Folder Baku
                </p>
              </div>

              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-neutral-500 dark:text-[#85858b]'>
                  <RefreshCw className='h-4 w-4' strokeWidth={1.5} />
                  <span className='text-xs font-medium'>Portal Pusat</span>
                </div>
                <p className='mt-2 text-lg font-medium text-neutral-900 dark:text-[#ededed]'>
                  ZIAPP Ready
                </p>
                <p className='mt-1 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                  Bridge Auto-Submit
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Status Siklus Tahapan ZI Saat Ini */}
        <Card className='rounded-2xl border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none'>
          <CardContent className='space-y-4 p-6'>
            <div className='flex flex-col gap-3 border-b border-neutral-200/80 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08]'>
              <div className='space-y-1'>
                <div className='flex flex-wrap items-center gap-2 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                  <span className='inline-flex items-center gap-1.5 font-mono tabular-nums'>
                    <Milestone className='h-4 w-4' strokeWidth={1.5} />
                    Siklus {currentYear}
                  </span>
                  <span aria-hidden='true'>·</span>
                  <span className='inline-flex items-center gap-1.5'>
                    <Calendar className='h-4 w-4' strokeWidth={1.5} />
                    Bulan berjalan:{' '}
                    <span className='font-medium text-neutral-900 dark:text-[#ededed]'>
                      {namaBulanAktif}
                    </span>
                  </span>
                </div>
                <div className='flex flex-wrap items-center gap-2'>
                  <h2 className='text-base font-medium text-neutral-900 dark:text-[#ededed]'>
                    Status Siklus Tahapan ZI Saat Ini
                  </h2>
                  <Badge
                    variant='outline'
                    className='rounded-md border-blue-600/20 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-400'
                  >
                    {activeStage.no}: {activeStage.title}
                  </Badge>
                </div>
              </div>

              <Link href='/rebo/informasi?tab=roadmap'>
                <Button
                  variant='outline'
                  size='sm'
                  className='h-8 shrink-0 gap-2 rounded-lg border-neutral-200 bg-neutral-50 px-3 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                >
                  <Milestone
                    className='h-4 w-4 text-neutral-500 dark:text-[#a1a1a6]'
                    strokeWidth={1.5}
                  />
                  <span>Buka Roadmap</span>
                  <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                </Button>
              </Link>
            </div>

            {/* Stepper Progress Visual */}
            <div className='space-y-3'>
              <div className='flex items-center justify-between text-xs'>
                <span className='text-neutral-600 dark:text-[#a1a1a6]'>
                  Progres tahunan menuju WBK:{' '}
                  <span className='font-mono font-medium text-blue-700 tabular-nums dark:text-blue-400'>
                    {cyclePercent}%
                  </span>
                </span>
                <span className='font-mono text-neutral-500 dark:text-[#85858b]'>
                  {activeStage.period} · {activeStage.title}
                </span>
              </div>

              <div className='grid grid-cols-5 gap-2'>
                {tahapanList.map((t) => {
                  const isCompleted = currentMonth > t.end;
                  const isActive =
                    currentMonth >= t.start && currentMonth <= t.end;

                  return (
                    <Link
                      key={t.id}
                      href='/rebo/informasi?tab=roadmap'
                      className={`rounded-lg border p-3 text-center transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isActive
                          ? 'border-blue-600 bg-blue-50/70 dark:border-blue-400/60 dark:bg-blue-500/10'
                          : isCompleted
                            ? 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:hover:bg-[#2a2a2d]'
                            : 'border-neutral-200/80 bg-white hover:bg-neutral-50 dark:border-white/[0.06] dark:bg-[#141415] dark:hover:bg-[#19191b]'
                      }`}
                    >
                      <div className='flex items-center justify-center gap-1.5 text-xs font-medium'>
                        {isCompleted ? (
                          <CheckCircle2
                            className='h-4 w-4 text-emerald-600 dark:text-[#4cc38a]'
                            strokeWidth={1.5}
                          />
                        ) : isActive ? (
                          <span className='h-2 w-2 rounded-full bg-blue-600 dark:bg-blue-400' />
                        ) : (
                          <span className='h-1.5 w-1.5 rounded-full bg-neutral-300 dark:bg-neutral-600' />
                        )}
                        <span
                          className={`tabular-nums ${
                            isActive
                              ? 'text-blue-800 dark:text-blue-300'
                              : isCompleted
                                ? 'text-neutral-800 dark:text-[#ededed]'
                                : 'text-neutral-500 dark:text-[#85858b]'
                          }`}
                        >
                          {t.no}
                        </span>
                      </div>
                      <div className='mt-1 hidden truncate text-xs text-neutral-500 sm:block dark:text-[#a1a1a6]'>
                        {t.period}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Fokus Aktif Saat Ini */}
            <div className='flex flex-col gap-3 rounded-xl border border-neutral-200/80 bg-neutral-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.08] dark:bg-[#232325]'>
              <div className='space-y-1'>
                <div className='flex items-center gap-2 text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                  <Target
                    className='h-4 w-4 text-blue-700 dark:text-blue-400'
                    strokeWidth={1.5}
                  />
                  <span>Sasaran Kerja Aktif ({activeStage.period})</span>
                </div>
                <p className='text-xs leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  {activeStage.desc}
                </p>
              </div>

              <div className='flex shrink-0 items-center'>
                <Link href={activeStage.actionUrl}>
                  <Button
                    size='sm'
                    className='h-8 gap-2 rounded-lg bg-blue-700 px-3 text-xs font-medium text-white transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-blue-800 active:scale-[0.98] dark:bg-[#ededed] dark:text-[#141415] dark:hover:bg-white'
                  >
                    <span>{activeStage.actionText}</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pusat Aksi Cepat */}
        <section className='space-y-4'>
          <div className='flex flex-wrap items-center justify-between gap-2'>
            <h2 className='text-base font-medium text-neutral-900 dark:text-[#ededed]'>
              Pusat Aksi Cepat
            </h2>
            <span className='text-xs text-neutral-500 dark:text-[#85858b]'>
              Pintasan akses dokumen &amp; reviu
            </span>
          </div>

          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-5'>
            <Link href='/rebo/command-center' className='block'>
              <Button
                variant='outline'
                className='h-auto w-full cursor-pointer items-center justify-between rounded-xl border-neutral-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-50 active:scale-[0.98] dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:bg-[#232325]'
              >
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <Tv className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className='text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                      Command Center
                    </div>
                    <div className='text-xs text-neutral-500 dark:text-[#85858b]'>
                      Mode TV Kiosk Lobi
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className='h-4 w-4 shrink-0 text-neutral-400 dark:text-[#85858b]'
                  strokeWidth={1.5}
                />
              </Button>
            </Link>

            <Link href='/rebo/formRB/area' className='block'>
              <Button
                variant='outline'
                className='h-auto w-full cursor-pointer items-center justify-between rounded-xl border-neutral-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-50 active:scale-[0.98] dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:bg-[#232325]'
              >
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <FileText className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className='text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                      Input Bukti Dukung
                    </div>
                    <div className='text-xs text-neutral-500 dark:text-[#85858b]'>
                      Area Pengungkit &amp; Hasil
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className='h-4 w-4 shrink-0 text-neutral-400 dark:text-[#85858b]'
                  strokeWidth={1.5}
                />
              </Button>
            </Link>

            <Link href='/rebo/monitoring' className='block'>
              <Button
                variant='outline'
                className='h-auto w-full cursor-pointer items-center justify-between rounded-xl border-neutral-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-50 active:scale-[0.98] dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:bg-[#232325]'
              >
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <TrendingUp className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className='text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                      Monitoring Capaian
                    </div>
                    <div className='text-xs text-neutral-500 dark:text-[#85858b]'>
                      Grafik &amp; Deviasi Nilai
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className='h-4 w-4 shrink-0 text-neutral-400 dark:text-[#85858b]'
                  strokeWidth={1.5}
                />
              </Button>
            </Link>

            <Link href='/rebo/kanban' className='block'>
              <Button
                variant='outline'
                className='h-auto w-full cursor-pointer items-center justify-between rounded-xl border-neutral-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-50 active:scale-[0.98] dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:bg-[#232325]'
              >
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <Kanban className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className='text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                      Kanban Tindak Lanjut
                    </div>
                    <div className='text-xs text-neutral-500 dark:text-[#85858b]'>
                      Kartu Perbaikan Bukti
                    </div>
                  </div>
                </div>
                <ChevronRight
                  className='h-4 w-4 shrink-0 text-neutral-400 dark:text-[#85858b]'
                  strokeWidth={1.5}
                />
              </Button>
            </Link>

            <a
              href='/api/export/lke'
              target='_blank'
              rel='noopener noreferrer'
              className='block'
            >
              <Button
                variant='outline'
                className='h-auto w-full cursor-pointer items-center justify-between rounded-xl border-neutral-200/80 bg-white p-4 text-left shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-50 active:scale-[0.98] dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:bg-[#232325]'
              >
                <div className='flex items-center gap-3'>
                  <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <FileSpreadsheet className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <div>
                    <div className='text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                      Unduh Excel LKE
                    </div>
                    <div className='text-xs text-neutral-500 dark:text-[#85858b]'>
                      Format Resmi KemenPAN-RB
                    </div>
                  </div>
                </div>
                <Download
                  className='h-4 w-4 shrink-0 text-neutral-400 dark:text-[#85858b]'
                  strokeWidth={1.5}
                />
              </Button>
            </a>
          </div>
        </section>

        {/* Papan Apresiasi & Klasemen 6 Pilar (Leaderboard Hub) */}
        <Suspense fallback={<OverviewWidgetSkeleton />}>
          <LeaderboardSummaryWidget />
        </Suspense>

        {/* Indikator Efisiensi & Dampak Paperless (Green Governance) */}
        <Suspense fallback={<OverviewWidgetSkeleton />}>
          <PaperlessSummaryWidget />
        </Suspense>

        {/* Fitur Terbaru REBO */}
        <section className='space-y-4'>
          <div className='space-y-1'>
            <h2 className='text-base font-medium text-neutral-900 dark:text-[#ededed]'>
              Fitur Terbaru REBO
            </h2>
            <p className='text-xs text-neutral-500 dark:text-[#a1a1a6]'>
              Kapabilitas platform untuk memudahkan seluruh tim kerja dan admin
              Satker BPS Sitaro.
            </p>
          </div>

          <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
            {/* Card 1: Form Bukti Dukung */}
            <Card className='flex flex-col justify-between rounded-2xl border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:border-white/[0.16]'>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <FileText className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <span className='font-mono text-xs text-neutral-500 dark:text-[#85858b]'>
                    Tim Kerja
                  </span>
                </div>

                <div>
                  <h3 className='text-sm font-medium text-neutral-900 dark:text-[#ededed]'>
                    Form Bukti Dukung
                  </h3>
                  <p className='mt-0.5 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                    Kelola dan submit bukti dukung RB
                  </p>
                </div>

                <p className='text-xs leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  Pengumpulan dokumen bukti dukung yang terorganisir untuk
                  mendukung implementasi Zona Integritas Reformasi Birokrasi.
                </p>
              </div>

              <div className='pt-4'>
                <Link href='/rebo/formRB/area'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-8 w-full gap-2 rounded-lg border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                  >
                    <span>Mulai Input</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Card 2: Reviu Berjenjang, Analisis Deviasi & Monitoring */}
            <Card className='flex flex-col justify-between rounded-2xl border-blue-600/25 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-blue-600/50 dark:border-blue-400/25 dark:bg-[#19191b] dark:shadow-none dark:hover:border-blue-400/45'>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400'>
                    <TrendingUp className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <Badge
                    variant='outline'
                    className='rounded-md border-blue-600/20 bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-400'
                  >
                    Monitoring
                  </Badge>
                </div>

                <div>
                  <h3 className='text-sm font-medium text-neutral-900 dark:text-[#ededed]'>
                    Reviu Berjenjang &amp; Analisis Deviasi
                  </h3>
                  <p className='mt-0.5 text-xs text-blue-700 dark:text-blue-400'>
                    Skor Usulan vs Verifikasi TPI · Real-Time
                  </p>
                </div>

                <p className='text-xs leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  Validasi bertahap oleh Koordinator dan TPI, dilengkapi
                  monitoring capaian nilai dan deteksi deviasi skor usulan.
                </p>
              </div>

              <div className='pt-4'>
                <Link href='/rebo/monitoring'>
                  <Button
                    size='sm'
                    className='h-8 w-full gap-2 rounded-lg bg-blue-700 text-xs font-medium text-white transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-blue-800 dark:bg-[#ededed] dark:text-[#141415] dark:hover:bg-white'
                  >
                    <Activity className='h-4 w-4' strokeWidth={1.5} />
                    <span>Buka Monitoring Nilai</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Card 3: Kanban Tindak Lanjut */}
            <Card className='flex flex-col justify-between rounded-2xl border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:border-white/[0.16]'>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <Kanban className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <span className='font-mono text-xs text-neutral-500 dark:text-[#85858b]'>
                    Task Tracking
                  </span>
                </div>

                <div>
                  <h3 className='text-sm font-medium text-neutral-900 dark:text-[#ededed]'>
                    Kanban Board Tindak Lanjut
                  </h3>
                  <p className='mt-0.5 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                    Otomasi kartu tugas dari catatan revisi
                  </p>
                </div>

                <p className='text-xs leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  Setiap catatan revisi verifikator otomatis menjadi kartu tugas
                  untuk memantau progres dan tenggat perbaikan berkas.
                </p>
              </div>

              <div className='pt-4'>
                <Link href='/rebo/kanban'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-8 w-full gap-2 rounded-lg border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                  >
                    <span>Kelola Tindak Lanjut</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Card 4: Generator GDrive & Manajemen Periode */}
            <Card className='flex flex-col justify-between rounded-2xl border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:border-white/[0.16]'>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <FolderSync className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <span className='inline-flex items-center gap-1.5 font-mono text-xs text-neutral-500 dark:text-[#85858b]'>
                    <Lock className='h-3.5 w-3.5' strokeWidth={1.5} />
                    Khusus Admin
                  </span>
                </div>

                <div>
                  <h3 className='text-sm font-medium text-neutral-900 dark:text-[#ededed]'>
                    Generator GDrive &amp; Manajemen Periode
                  </h3>
                  <p className='mt-0.5 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                    Siklus multi-tahun &amp; struktur folder baku
                  </p>
                </div>

                <p className='text-xs leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  Pengaturan siklus evaluasi multi-periode (2025, 2026), kloning
                  indikator satu klik, serta provisioning folder Google Drive
                  resmi instansi.
                </p>
              </div>

              <div className='flex items-center gap-2 pt-4'>
                <Link href='/rebo/admin/periode' className='flex-1'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-8 w-full rounded-lg border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                  >
                    Periode
                  </Button>
                </Link>
                <Link href='/rebo/admin/gdrive-generator' className='flex-1'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-8 w-full gap-1.5 rounded-lg border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                  >
                    <span>GDrive</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Card 5: Jembatan Web Pusat */}
            <Card className='flex flex-col justify-between rounded-2xl border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:border-white/[0.16]'>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <RefreshCw className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <span className='font-mono text-xs text-neutral-500 dark:text-[#85858b]'>
                    Integrasi Pusat
                  </span>
                </div>

                <div>
                  <h3 className='text-sm font-medium text-neutral-900 dark:text-[#ededed]'>
                    Jembatan &amp; Auto-Submit ZIAPP
                  </h3>
                  <p className='mt-0.5 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                    Sinergi dengan portal ZIAPP pusat
                  </p>
                </div>

                <p className='text-xs leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  Sinkronisasi link bukti dukung terverifikasi ke portal
                  evaluasi ZIAPP pusat melalui ekstensi REBO Sync Assistant.
                </p>
              </div>

              <div className='pt-4'>
                <Link href='/rebo/informasi'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-8 w-full gap-2 rounded-lg border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                  >
                    <span>Pelajari Alur</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
              </div>
            </Card>

            {/* Card 6: Notifikasi WhatsApp Otomatis */}
            <Card className='flex flex-col justify-between rounded-2xl border-neutral-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-neutral-300 dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none dark:hover:border-white/[0.16]'>
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <div className='flex h-9 w-9 items-center justify-center rounded-lg bg-neutral-100 text-neutral-600 dark:bg-[#232325] dark:text-[#a1a1a6]'>
                    <MessageSquare className='h-4 w-4' strokeWidth={1.5} />
                  </div>
                  <span className='font-mono text-xs text-neutral-500 dark:text-[#85858b]'>
                    Otomasi Notifikasi
                  </span>
                </div>

                <div>
                  <h3 className='text-sm font-medium text-neutral-900 dark:text-[#ededed]'>
                    Notifikasi WhatsApp Otomatis
                  </h3>
                  <p className='mt-0.5 text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                    Pengingat tenggat &amp; pembaruan status
                  </p>
                </div>

                <p className='text-xs leading-relaxed text-neutral-600 dark:text-[#a1a1a6]'>
                  Pengingat otomatis batas waktu, konfirmasi pengunggahan bukti,
                  serta info catatan revisi dikirim langsung ke WhatsApp
                  penanggung jawab pilar.
                </p>
              </div>

              <div className='pt-4'>
                <Link href='/rebo/admin/kontak'>
                  <Button
                    variant='outline'
                    size='sm'
                    className='h-8 w-full gap-2 rounded-lg border-neutral-200 bg-neutral-50 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                  >
                    <span>Kelola Kontak &amp; Notif</span>
                    <ArrowRight className='h-4 w-4' strokeWidth={1.5} />
                  </Button>
                </Link>
              </div>
            </Card>
          </div>
        </section>

        {/* Alur Kolaborasi ZI */}
        <Card className='rounded-2xl border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] dark:border-white/[0.08] dark:bg-[#19191b] dark:shadow-none'>
          <CardContent className='space-y-4 p-6'>
            <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
              <div className='space-y-1'>
                <h2 className='flex items-center gap-2 text-base font-medium text-neutral-900 dark:text-[#ededed]'>
                  <Building2
                    className='h-4 w-4 text-neutral-500 dark:text-[#a1a1a6]'
                    strokeWidth={1.5}
                  />
                  <span>Alur Kerja Menuju Predikat WBK &amp; WBBM</span>
                </h2>
                <p className='text-xs text-neutral-500 dark:text-[#a1a1a6]'>
                  Tahapan berjenjang di REBO untuk menjamin kelayakan bukti
                  dukung BPS Sitaro sebelum dikirim ke pusat.
                </p>
              </div>
              <Link href='/rebo/informasi'>
                <Button
                  size='sm'
                  variant='outline'
                  className='h-8 shrink-0 gap-2 rounded-lg border-neutral-200 bg-neutral-50 px-3 text-xs font-medium text-neutral-700 transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-neutral-100 dark:border-white/[0.08] dark:bg-[#232325] dark:text-[#ededed] dark:hover:bg-[#2a2a2d]'
                >
                  <BookOpen
                    className='h-4 w-4 text-neutral-500 dark:text-[#a1a1a6]'
                    strokeWidth={1.5}
                  />
                  <span>Pusat Informasi &amp; Bagan</span>
                </Button>
              </Link>
            </div>

            <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                  <span className='font-mono text-neutral-500 tabular-nums dark:text-[#85858b]'>
                    01
                  </span>
                  <span>Penyusunan Bukti</span>
                </div>
                <p className='mt-2 text-xs font-medium text-neutral-700 dark:text-[#ededed]'>
                  Operator Tim Kerja
                </p>
                <p className='mt-1 text-xs leading-relaxed text-neutral-500 dark:text-[#a1a1a6]'>
                  Unggah berkas ke GDrive resmi dan input klaim nilai mandiri.
                </p>
              </div>

              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                  <span className='font-mono text-neutral-500 tabular-nums dark:text-[#85858b]'>
                    02
                  </span>
                  <span>Reviu Koordinator</span>
                </div>
                <p className='mt-2 text-xs font-medium text-neutral-700 dark:text-[#ededed]'>
                  Koordinator Pilar 1 s.d 6
                </p>
                <p className='mt-1 text-xs leading-relaxed text-neutral-500 dark:text-[#a1a1a6]'>
                  Periksa kesesuaian berkas dan berikan catatan perbaikan bila
                  perlu.
                </p>
              </div>

              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                  <span className='font-mono text-neutral-500 tabular-nums dark:text-[#85858b]'>
                    03
                  </span>
                  <span>Pre-Audit &amp; QA</span>
                </div>
                <p className='mt-2 text-xs font-medium text-neutral-700 dark:text-[#ededed]'>
                  TPI &amp; Ketua ZI
                </p>
                <p className='mt-1 text-xs leading-relaxed text-neutral-500 dark:text-[#a1a1a6]'>
                  Verifikasi izin akses tautan dan uji kelengkapan dokumen
                  wajib.
                </p>
              </div>

              <div className='rounded-xl border border-neutral-200/80 bg-neutral-50/70 p-4 dark:border-white/[0.08] dark:bg-[#232325]'>
                <div className='flex items-center gap-2 text-xs font-medium text-neutral-900 dark:text-[#ededed]'>
                  <span className='font-mono text-neutral-500 tabular-nums dark:text-[#85858b]'>
                    04
                  </span>
                  <span>Sinkronisasi Pusat</span>
                </div>
                <p className='mt-2 text-xs font-medium text-neutral-700 dark:text-[#ededed]'>
                  Asesmen Nasional
                </p>
                <p className='mt-1 text-xs leading-relaxed text-neutral-500 dark:text-[#a1a1a6]'>
                  Data terverifikasi siap disubmit ke portal ZIAPP pusat.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Widget Mengambang Pengumuman & Arahan Pimpinan */}
      <PengumumanBanner />
    </>
  );
}
