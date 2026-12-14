"use client";

import NotFoundPage from "@/components/NotFoundPage";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <NotFoundPage
      code="500"
      eyebrow="Gangguan sementara"
      message="Terjadi kesalahan saat memuat halaman"
      description="Permintaan tidak dapat diselesaikan sekarang. Muat ulang bagian ini atau kembali ke jalur utama PojokUMK."
      onRetry={reset}
    />
  );
}
