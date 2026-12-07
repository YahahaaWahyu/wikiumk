"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import DeleteDialog from "@/components/DeleteDialog";

export default function DeleteArticleButton({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const router = useRouter();

  async function remove() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/articles/${encodeURIComponent(slug)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        busyRef.current = false;
        setError(body?.message ?? "Gagal menghapus artikel");
        setOpen(false);
        return;
      }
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
    <span className="inline-flex flex-col gap-1">
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={busy}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3 text-[13px] font-medium text-red-700 transition-colors hover:bg-red-500/20 disabled:opacity-40 dark:text-red-300"
      >
        <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
        <span>Hapus</span>
      </button>
      {error && (
        <span role="alert" className="text-[11px] leading-tight text-red-600 dark:text-red-400">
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
