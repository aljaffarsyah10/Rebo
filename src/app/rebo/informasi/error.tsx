'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function InformasiError({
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
      title='Terjadi Gangguan pada Halaman Informasi RB'
      description='Informasi struktur hierarki Zona Integritas dan matriks risiko gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
