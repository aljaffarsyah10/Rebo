'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function PstQrcodeError({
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
      title='Terjadi Gangguan pada Halaman QR Code PST'
      description='Generator dan data QR Code Pelayanan Statistik Terpadu gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
