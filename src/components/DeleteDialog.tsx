"use client";

import { useEffect } from "react";

interface DeleteDialogProps {
  articleTitle: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function DeleteDialog({
  articleTitle,
  busy,
  onCancel,
  onConfirm,
}: DeleteDialogProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div className="modal-sheet surface-card w-full max-w-[420px] rounded-[24px] p-6 shadow-2xl">
        <h2 id="delete-dialog-title" className="text-[18px] font-semibold text-ink">
          Hapus artikel ini?
        </h2>
        <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
          Artikel{" "}
          <span className="font-medium text-ink">
            &ldquo;{articleTitle.trim() || "Tanpa judul"}&rdquo;
          </span>{" "}
          akan dihapus permanen dan tidak dapat dikembalikan.
        </p>

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-chrome px-4 text-[14px] font-medium text-ink transition-colors hover:bg-fill disabled:opacity-40"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center rounded-xl bg-red-600 px-5 text-[14px] font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
          >
            {busy ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
