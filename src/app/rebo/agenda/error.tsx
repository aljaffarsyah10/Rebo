'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function AgendaError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <ReboErrorFallback
      error={error}
      reset={reset}
      title='Terjadi Gangguan pada Halaman Agenda Kegiatan'
      description='Jadwal dan agenda kegiatan Reformasi Birokrasi gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
