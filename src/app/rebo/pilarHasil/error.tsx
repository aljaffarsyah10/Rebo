'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function PilarHasilError({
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
      title='Terjadi Gangguan pada Halaman Pilar Hasil'
      description='Data penilaian dan capaian Pilar Hasil gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
