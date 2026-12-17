"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Category } from "@/lib/data";

const inputClass =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-4 text-[14px] text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none";

// Dialog hapus memakai peringatan berbeda untuk kategori berisi artikel. Kategori
// seperti itu sengaja tidak diberi tombol konfirmasi supaya tidak terhapus diam-diam.
function HapusDialog({
  kategori,
  busy,
  onCancel,
  onConfirm,
}: {
  kategori: Category;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  const berisi = kategori.articleCount > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="hapus-kategori-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onCancel();
      }}
    >
      <div className="modal-sheet surface-card w-full max-w-[420px] rounded-2xl p-6 shadow-2xl">
        <h2 id="hapus-kategori-title" className="text-[18px] font-semibold text-ink">
          Hapus kategori ini?
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-muted">
          {berisi
            ? `Kategori ini masih berisi ${kategori.articleCount} artikel. Pindahkan atau hapus artikelnya dulu sebelum kategori dihapus.`
            : "Kategori ini sedang kosong, menghapusnya tidak mengubah artikel mana pun."}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex h-10 items-center justify-center rounded-xl border border-line-strong px-4 text-[14px] font-medium text-ink transition-colors hover:bg-fill"
          >
            {berisi ? "Tutup" : "Batal"}
          </button>
          {!berisi && (
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              className="inline-flex h-10 items-center justify-center rounded-xl bg-red-600 px-4 text-[14px] font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-50"
            >
              {busy ? "Menghapus..." : "Hapus"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [removing, setRemoving] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);

  async function kirim(url: string, method: string, body?: unknown) {
    const res = await fetch(url, {
      method,
      headers: {
        "content-type": "application/json",
        origin: window.location.origin,
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const data = (await res.json().catch(() => null)) as { message?: string } | null;
    if (!res.ok) throw new Error(data?.message ?? "Permintaan gagal");
    return data;
  }

  async function jalankan(runs: () => Promise<void>, pesanGagal: string) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await runs();
    } catch (err) {
      setError(err instanceof Error ? err.message : pesanGagal);
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }

  function tambah(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Nama kategori wajib diisi");
      return;
    }
    void jalankan(async () => {
      await kirim("/api/categories", "POST", { name: trimmed });
      setName("");
      router.refresh();
    }, "Gagal menambah kategori");
  }

  function simpan() {
    const trimmed = editName.trim();
    if (!trimmed) {
      setError("Nama kategori wajib diisi");
      return;
    }
    void jalankan(async () => {
      await kirim(`/api/categories/${encodeURIComponent(editing ?? "")}`, "PATCH", {
        name: trimmed,
      });
      setEditing(null);
      router.refresh();
    }, "Gagal mengubah nama kategori");
  }

  function hapus() {
    if (!removing) return;
    void jalankan(async () => {
      await kirim(`/api/categories/${encodeURIComponent(removing.slug)}`, "DELETE");
      setRemoving(null);
      router.refresh();
    }, "Gagal menghapus kategori");
  }

  return (
    <div className="surface-card rounded-2xl p-6">
      <form onSubmit={tambah} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="category-name" className="block text-[13px] font-medium text-ink">
            Nama kategori
          </label>
          <input
            id="category-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={50}
            placeholder="misalnya Akademik"
            className={`mt-2 ${inputClass}`}
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover disabled:opacity-50"
        >
          <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
          <span>{busy ? "Menyimpan..." : "Tambah kategori"}</span>
        </button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-[13px] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      <ul className="mt-6 divide-y divide-line border-t border-line">
        {categories.map((kategori) => (
          <li key={kategori.slug} className="flex flex-wrap items-center justify-between gap-3 py-4">
            {editing === kategori.slug ? (
              <div className="flex flex-1 flex-wrap items-center gap-2">
                <label htmlFor="category-rename" className="sr-only">
                  Nama kategori baru
                </label>
                <input
                  id="category-rename"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  maxLength={50}
                  autoFocus
                  className={`${inputClass} h-10 max-w-[320px] flex-1`}
                />
                <button
                  type="button"
                  onClick={simpan}
                  disabled={busy}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-brand px-4 text-[13px] font-medium text-white transition-colors hover:bg-brand-hover disabled:opacity-50"
                >
                  Simpan
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-line-strong px-4 text-[13px] font-medium text-ink transition-colors hover:bg-fill"
                >
                  Batal
                </button>
              </div>
            ) : (
              <>
                <div>
                  <p className="text-[14px] font-medium text-ink">{kategori.name}</p>
                  <p className="mt-0.5 font-mono text-[12px] tabular-nums text-muted">
                    {kategori.articleCount} artikel · {kategori.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(kategori.slug);
                      setEditName(kategori.name);
                      setError(null);
                    }}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-line-strong px-3 text-[13px] font-medium text-ink transition-colors hover:bg-fill"
                  >
                    <Pencil size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Ubah nama</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRemoving(kategori);
                      setError(null);
                    }}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-red-500/25 bg-red-500/10 px-3 text-[13px] font-medium text-red-700 transition-colors hover:bg-red-500/20 dark:text-red-300"
                  >
                    <Trash2 size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
        {categories.length === 0 && (
          <li className="py-4 text-[14px] text-muted">Belum ada kategori.</li>
        )}
      </ul>

      {removing && (
        <HapusDialog
          kategori={removing}
          busy={busy}
          onCancel={() => setRemoving(null)}
          onConfirm={hapus}
        />
      )}
    </div>
  );
}
