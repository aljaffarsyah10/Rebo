'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function WbsError({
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
      title='Terjadi Gangguan pada Halaman Whistleblowing System'
      description='Layanan pengaduan dan pelaporan WBS gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
