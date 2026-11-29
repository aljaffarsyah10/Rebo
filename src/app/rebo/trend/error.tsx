'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function TrendError({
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
      title='Terjadi Gangguan pada Halaman Tren Kinerja'
      description='Grafik dan analisis tren capaian Reformasi Birokrasi gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
