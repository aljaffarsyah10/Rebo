'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function SentimentError({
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
      title='Terjadi Gangguan pada Halaman Analisis Sentimen'
      description='Data analisis sentimen dan kepuasan layanan gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
