'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function NotulenError({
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
      title='Terjadi Gangguan pada Halaman Notulen Rapat'
      description='Catatan dan notulen rapat tim kerja gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
