"use client";

// Konfirmasi hapus, struktur dan kelas sama dengan SaveDialog supaya kedua
// konfirmasi tampil seragam.
interface DeleteDialogProps {
  articleTitle: string;
  // Saat true permintaan sudah berjalan, tombol konfirmasi dikunci supaya
  // klik ganda tidak mengirim dua kali.
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteDialog({ articleTitle, busy, onCancel, onConfirm }: DeleteDialogProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 px-4"
    >
      <div className="w-full max-w-[400px] rounded-lg border border-line bg-paper p-6 shadow-lg">
        <h2
          id="delete-dialog-title"
          className="text-[15px] font-semibold leading-[18px]"
        >
          Hapus artikel ini?
        </h2>
        <p className="mt-2 text-[13px] leading-4 text-muted">
          Artikel{" "}
          <span className="font-medium text-ink">
            &ldquo;{articleTitle.trim() || "Tanpa judul"}&rdquo;
          </span>{" "}
          akan dihapus permanen dan tidak bisa dikembalikan.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-9 items-center justify-center rounded-lg border border-line bg-chrome px-5 text-[13px] text-ink hover:bg-fill transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-dark px-5 text-[13px] text-paper hover:opacity-90 transition-opacity disabled:opacity-40"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
