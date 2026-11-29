'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function FasilitasDifabelError({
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
      title='Terjadi Gangguan pada Halaman Fasilitas Difabel'
      description='Informasi dan monitoring fasilitas ramah difabel gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
