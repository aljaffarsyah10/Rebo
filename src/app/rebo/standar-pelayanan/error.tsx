'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function StandarPelayananError({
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
      title='Terjadi Gangguan pada Halaman Standar Pelayanan'
      description='Dokumen dan informasi standar pelayanan publik gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
