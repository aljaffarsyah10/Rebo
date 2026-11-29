'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function PaperlessError({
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
      title='Terjadi Gangguan pada Halaman Paperless'
      description='Data efisiensi kertas dan digitalisasi dokumen gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
