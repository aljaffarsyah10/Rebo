'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function DataRbError({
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
      title='Terjadi Gangguan pada Halaman Master Data RB'
      description='Data master pilar, subpilar, atau pertanyaan Reformasi Birokrasi gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
