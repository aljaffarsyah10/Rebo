'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  type PengumumanBroadcast,
  type BroadcastTipe,
  BROADCAST_TIPE_CONFIG
} from '@/lib/broadcast/broadcast-types';
import { getBroadcastListAction } from '@/actions/broadcast-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import {
  Megaphone,
  AlertTriangle,
  Clock,
  Info,
  X,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  UserCheck,
  Calendar,
  Sparkles
} from 'lucide-react';
import Link from 'next/link';

interface PengumumanBannerProps {
  initialData?: PengumumanBroadcast | PengumumanBroadcast[] | null;
}

const DISMISS_KEY_PREFIX = 'rebo_dismissed_banner_';

function normalizeInitialData(
  initialData?: PengumumanBroadcast | PengumumanBroadcast[] | null
): PengumumanBroadcast[] {
  if (!initialData) return [];
  const list = Array.isArray(initialData) ? initialData : [initialData];
  return list.filter((item) => item.is_active_banner);
}

function renderTipeIcon(tipe: BroadcastTipe, className = 'h-4 w-4') {
  const iconName =
    BROADCAST_TIPE_CONFIG[tipe]?.iconName ??
    BROADCAST_TIPE_CONFIG.ARAHAN_PIMPINAN.iconName;

  switch (iconName) {
    case 'alert':
      return (
        <AlertTriangle
          className={`${className} text-red-600 dark:text-red-400`}
        />
      );
    case 'clock':
      return (
        <Clock className={`${className} text-amber-600 dark:text-amber-400`} />
      );
    case 'info':
      return (
        <Info
          className={`${className} text-emerald-600 dark:text-emerald-400`}
        />
      );
    case 'megaphone':
    default:
      return (
        <Megaphone
          className={`${className} text-blue-600 dark:text-blue-400`}
        />
      );
  }
}

export function PengumumanBanner({ initialData }: PengumumanBannerProps) {
  const [announcements, setAnnouncements] = useState<PengumumanBroadcast[]>(
    () => normalizeInitialData(initialData)
  );
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isOpenDialog, setIsOpenDialog] = useState(false);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    function readDismissedIds(items: PengumumanBroadcast[]) {
      const hidden: string[] = [];
      for (const item of items) {
        try {
          if (
            sessionStorage.getItem(`${DISMISS_KEY_PREFIX}${item.id}`) === 'true'
          ) {
            hidden.push(item.id);
          }
        } catch {
          // ignore storage errors
        }
      }
      setDismissedIds(hidden);
    }

    async function loadAnnouncements() {
      try {
        const res = await getBroadcastListAction({ activeOnly: true });
        if (res.success && res.data && res.data.length > 0) {
          const todayStr = new Date().toISOString().split('T')[0];
          const validToday = res.data.filter(
            (item) =>
              item.is_active_banner &&
              (!item.berlaku_sampai || item.berlaku_sampai >= todayStr)
          );
          const activeList =
            validToday.length > 0
              ? validToday
              : res.data.filter((item) => item.is_active_banner);

          setAnnouncements(activeList);
          readDismissedIds(activeList);
        } else {
          setAnnouncements([]);
        }
      } catch {
        // silent fail
      } finally {
        setLoading(false);
      }
    }

    if (!initialData) {
      loadAnnouncements();
    } else {
      readDismissedIds(normalizeInitialData(initialData));
      setLoading(false);
    }
  }, [initialData]);

  const visibleAnnouncements = useMemo(
    () => announcements.filter((item) => !dismissedIds.includes(item.id)),
    [announcements, dismissedIds]
  );

  if (loading || visibleAnnouncements.length === 0) {
    return null;
  }

  const safeIndex = Math.min(activeIndex, visibleAnnouncements.length - 1);
  const current = visibleAnnouncements[safeIndex];
  const totalCount = visibleAnnouncements.length;

  const tipeMeta =
    BROADCAST_TIPE_CONFIG[current.tipe] ||
    BROADCAST_TIPE_CONFIG.ARAHAN_PIMPINAN;

  const formattedTgl = new Date(current.berlaku_sampai).toLocaleDateString(
    'id-ID',
    {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }
  );

  const handleDismissIds = (ids: string[]) => {
    setDismissedIds((prev) => Array.from(new Set([...prev, ...ids])));
    for (const id of ids) {
      try {
        sessionStorage.setItem(`${DISMISS_KEY_PREFIX}${id}`, 'true');
      } catch {
        // ignore storage errors
      }
    }
  };

  const handleDismissCurrent = () => {
    handleDismissIds([current.id]);
    if (safeIndex >= totalCount - 1 && safeIndex > 0) {
      setActiveIndex(safeIndex - 1);
    }
  };

  const handleDismissAll = () => {
    handleDismissIds(visibleAnnouncements.map((item) => item.id));
    setIsExpanded(false);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev <= 0 ? totalCount - 1 : prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev >= totalCount - 1 ? 0 : prev + 1));
  };

  return (
    <>
      {!isExpanded ? (
        <div
          role='region'
          aria-label='Widget Arahan Pimpinan'
          className='fixed right-4 bottom-4 z-40 flex items-center gap-1 rounded-full border border-slate-200/90 bg-white/95 p-1 shadow-lg backdrop-blur-md transition-all sm:right-5 sm:bottom-5 dark:border-slate-700/80 dark:bg-slate-900/95'
        >
          <button
            type='button'
            onClick={() => setIsExpanded(true)}
            aria-expanded={false}
            aria-label={`Buka Arahan Pimpinan (${totalCount} pengumuman aktif)`}
            className='flex items-center gap-2 rounded-full px-3 py-1.5 text-left transition-colors hover:bg-slate-100/80 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:hover:bg-slate-800/80'
          >
            <span className='flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800'>
              {renderTipeIcon(current.tipe, 'h-3.5 w-3.5')}
            </span>
            <span className='text-xs font-semibold text-slate-800 dark:text-slate-100'>
              Arahan Pimpinan
            </span>
            <span className='inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-[11px] font-bold text-white tabular-nums dark:bg-blue-500'>
              {totalCount}
            </span>
            <ChevronUp className='h-3.5 w-3.5 text-slate-400 dark:text-slate-500' />
          </button>

          <button
            type='button'
            onClick={handleDismissAll}
            aria-label='Sembunyikan widget Arahan Pimpinan'
            title='Sembunyikan Arahan Pimpinan'
            className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:outline-none dark:hover:bg-slate-800 dark:hover:text-slate-200'
          >
            <X className='h-3.5 w-3.5' />
          </button>
        </div>
      ) : (
        <aside
          role='region'
          aria-label='Arahan Pimpinan'
          className='animate-in fade-in-0 slide-in-from-bottom-3 fixed right-4 bottom-4 left-4 z-40 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-xl backdrop-blur-md duration-200 sm:right-5 sm:bottom-5 sm:left-auto sm:w-[420px] dark:border-slate-800 dark:bg-slate-900/95'
        >
          {/* Header Widget */}
          <div className='flex items-center justify-between border-b border-slate-200/80 bg-slate-50/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/80'>
            <div className='flex items-center gap-2'>
              <span className='flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white shadow-2xs dark:bg-slate-800'>
                {renderTipeIcon(current.tipe, 'h-4 w-4')}
              </span>
              <span className='text-xs font-semibold text-slate-800 dark:text-slate-100'>
                Arahan Pimpinan
              </span>
              <span className='inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-200/80 px-1.5 text-[11px] font-semibold text-slate-700 tabular-nums dark:bg-slate-800 dark:text-slate-300'>
                {totalCount}
              </span>
            </div>

            <div className='flex items-center gap-1'>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                className='h-7 w-7 rounded-lg text-slate-500 hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                onClick={() => setIsExpanded(false)}
                aria-expanded={true}
                aria-label='Ciutkan widget Arahan Pimpinan'
                title='Ciutkan'
              >
                <ChevronDown className='h-4 w-4' />
              </Button>
              <Button
                type='button'
                size='icon'
                variant='ghost'
                className='h-7 w-7 rounded-lg text-slate-500 hover:bg-slate-200/60 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                onClick={handleDismissCurrent}
                aria-label='Tutup pengumuman ini'
                title='Tutup pengumuman ini'
              >
                <X className='h-4 w-4' />
              </Button>
            </div>
          </div>

          {/* Body Konten Pengumuman */}
          <div className='space-y-3 p-4'>
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <Badge
                variant='outline'
                className={`text-[10px] font-semibold tracking-wide uppercase ${tipeMeta.badgeClass}`}
              >
                <Sparkles className='mr-1 h-3 w-3' />
                {tipeMeta.label}
              </Badge>

              <span className='inline-flex items-center text-[11px] text-slate-500 dark:text-slate-400'>
                <Calendar className='mr-1 h-3 w-3' />
                s.d. {formattedTgl}
              </span>
            </div>

            <div className='space-y-1.5'>
              <h2 className='text-sm leading-snug font-bold text-slate-900 dark:text-slate-100'>
                {current.judul}
              </h2>
              <p className='line-clamp-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300'>
                {current.isi_pesan}
              </p>
            </div>

            <div className='flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-slate-800/80'>
              <span className='inline-flex items-center truncate text-[11px] font-medium text-slate-600 dark:text-slate-400'>
                <UserCheck className='mr-1.5 h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400' />
                <span className='truncate'>{current.pengirim_nama}</span>
              </span>

              <Button
                type='button'
                size='sm'
                variant='default'
                className='h-7.5 shrink-0 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700'
                onClick={() => setIsOpenDialog(true)}
              >
                <span>Baca Lengkap</span>
                <ChevronRight className='ml-1 h-3.5 w-3.5' />
              </Button>
            </div>

            {totalCount > 1 && (
              <div className='flex items-center justify-between border-t border-slate-100 pt-2 dark:border-slate-800/80'>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  className='h-7 px-2 text-xs text-slate-600 dark:text-slate-300'
                  onClick={handlePrev}
                  aria-label='Pengumuman sebelumnya'
                >
                  <ChevronLeft className='mr-1 h-3.5 w-3.5' />
                  Sebelumnya
                </Button>
                <span className='text-[11px] font-medium text-slate-500 tabular-nums dark:text-slate-400'>
                  {safeIndex + 1} / {totalCount}
                </span>
                <Button
                  type='button'
                  size='sm'
                  variant='ghost'
                  className='h-7 px-2 text-xs text-slate-600 dark:text-slate-300'
                  onClick={handleNext}
                  aria-label='Pengumuman berikutnya'
                >
                  Berikutnya
                  <ChevronRight className='ml-1 h-3.5 w-3.5' />
                </Button>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Dialog Baca Arahan Lengkap */}
      <Dialog open={isOpenDialog} onOpenChange={setIsOpenDialog}>
        <DialogContent className='max-w-2xl rounded-2xl'>
          <DialogHeader className='space-y-2'>
            <div className='flex items-center gap-2'>
              <Badge
                variant='outline'
                className={`text-xs font-semibold tracking-wide uppercase ${tipeMeta.badgeClass}`}
              >
                {tipeMeta.label}
              </Badge>
              <span className='text-xs text-slate-500 dark:text-slate-400'>
                Batas Tindak Lanjut: {formattedTgl}
              </span>
            </div>
            <DialogTitle className='text-lg leading-snug font-bold text-slate-900 md:text-xl dark:text-slate-100'>
              {current.judul}
            </DialogTitle>
            <DialogDescription className='text-xs text-slate-500'>
              Diterbitkan secara resmi oleh pimpinan BPS Kabupaten Kepulauan
              Sitaro
            </DialogDescription>
          </DialogHeader>

          {/* Profil Pengirim */}
          <div className='flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60'>
            <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300'>
              {current.pengirim_nama.charAt(0)}
            </div>
            <div className='space-y-0.5 text-xs'>
              <div className='font-semibold text-slate-800 dark:text-slate-200'>
                {current.pengirim_nama}
              </div>
              <div className='text-slate-500 dark:text-slate-400'>
                {current.pengirim_jabatan}
              </div>
            </div>
          </div>

          {/* Isi Lengkap Pesan */}
          <div className='max-h-[50vh] overflow-y-auto rounded-xl border border-slate-100 bg-white p-4 text-xs leading-relaxed whitespace-pre-wrap text-slate-800 md:text-sm dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200'>
            {current.isi_pesan}
          </div>

          <DialogFooter className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
            <Link
              href='/rebo/admin/broadcast'
              className='inline-flex items-center text-xs font-medium text-blue-600 hover:underline dark:text-blue-400'
              onClick={() => setIsOpenDialog(false)}
            >
              <ExternalLink className='mr-1.5 h-3.5 w-3.5' />
              Kelola di Manajemen Broadcast Admin
            </Link>

            <Button
              variant='outline'
              size='sm'
              onClick={() => setIsOpenDialog(false)}
            >
              Tutup
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
