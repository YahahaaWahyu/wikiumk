"use client";

import { useEffect } from "react";

interface SaveDialogProps {
  articleTitle: string;
  isEdit: boolean;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function SaveDialog({
  articleTitle,
  isEdit,
  busy,
  onCancel,
  onConfirm,
}: SaveDialogProps) {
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
      aria-labelledby="save-dialog-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div className="modal-sheet surface-card w-full max-w-[420px] rounded-2xl p-6 shadow-2xl">
        <h2 id="save-dialog-title" className="text-[18px] font-semibold text-ink">
          {isEdit ? "Simpan perubahan artikel?" : "Terbitkan artikel baru?"}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          {isEdit ? "Perubahan pada artikel " : "Artikel "}
          <span className="font-medium text-ink">
            &ldquo;{articleTitle.trim() || "Tanpa judul"}&rdquo;
          </span>{" "}
          akan disimpan ke basis data Wiki UMK.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-line bg-chrome px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-fill disabled:opacity-40"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            data-fill
            className="btn-fill inline-flex h-10 items-center justify-center rounded-xl bg-brand px-5 text-[14px] font-medium text-white disabled:opacity-50"
          >
            <span className="btn-fill-bg" aria-hidden="true" />
            {busy ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  );
}
