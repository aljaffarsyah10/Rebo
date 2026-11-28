'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function ArsipError({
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
      title='Terjadi Gangguan pada Halaman Arsip Digital'
      description='Katalog dokumen arsip Zona Integritas gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
