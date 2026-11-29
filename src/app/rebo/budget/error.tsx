'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function BudgetError({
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
      title='Terjadi Gangguan pada Halaman Realisasi Anggaran'
      description='Data anggaran dan realisasi kinerja gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
