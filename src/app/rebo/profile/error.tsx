'use client';

import { ReboErrorFallback } from '@/components/rebo/rebo-error-fallback';

export default function ProfileError({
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
      title='Terjadi Gangguan pada Halaman Profil Pengguna'
      description='Data profil, lencana penghargaan, dan preferensi notifikasi WhatsApp gagal dimuat untuk sementara. Silakan coba lagi atau kembali ke Overview.'
    />
  );
}
