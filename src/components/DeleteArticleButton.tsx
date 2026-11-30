"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import DeleteDialog from "@/components/DeleteDialog";

// Tombol hapus satu baris tabel admin. Konfirmasi memanggil DELETE lalu
// menyegarkan tabel tanpa memuat ulang halaman.
export default function DeleteArticleButton({ slug, title }: { slug: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // Ref sinkron menahan klik ganda sebelum render menonaktifkan tombol.
  const busyRef = useRef(false);
  const router = useRouter();

  async function remove() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`, { method: "DELETE" });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        busyRef.current = false;
        setError(body?.message ?? "Gagal menghapus artikel");
        setOpen(false);
        return;
      }
      // Pada jalur sukses ref sengaja tidak dilepas sampai dialog benar-benar
      // hilang dari layar supaya jendela sebelum render ulang tidak menerima klik.
      setOpen(false);
      router.refresh();
    } catch {
      busyRef.current = false;
      setError("Gagal menghapus artikel, periksa koneksi");
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <span className="flex flex-col gap-1">
      <span className="flex items-center gap-[6px]">
        <button
          type="button"
          onClick={() => setOpen(true)}
          disabled={busy}
          className="inline-flex h-8 items-center justify-center rounded-md bg-dark px-3 text-[13px] text-paper disabled:opacity-40"
        >
          Hapus
        </button>
      </span>
      {error && (
        <span role="alert" className="text-[11px] leading-[13px] text-red-600">
          {error}
        </span>
      )}
      {open && (
        <DeleteDialog
          articleTitle={title}
          busy={busy}
          onCancel={() => setOpen(false)}
          onConfirm={() => void remove()}
        />
      )}
    </span>
  );
}
