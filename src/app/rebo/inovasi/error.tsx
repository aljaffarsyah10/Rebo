'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function InovasiError({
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
      title='Terjadi Gangguan pada Halaman Inovasi Pelayanan'
      description='Daftar inovasi pelayanan publik gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
