"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const inputClass =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-4 text-[14px] text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none";

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}

export default function CommunityForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [slugDraft, setSlugDraft] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [rulesText, setRulesText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const slug = slugDraft ?? toSlug(name);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanSlug = toSlug(slug);
    const cleanDesc = description.trim();
    const rules = rulesText
      .split("\n")
      .map((r) => r.trim())
      .filter(Boolean)
      .slice(0, 8);

    if (cleanName.length < 2 || cleanName.length > 50) {
      setError("Nama komunitas wajib diisi antara 2 hingga 50 karakter.");
      return;
    }
    if (!/^[a-z0-9][a-z0-9-]{1,31}$/.test(cleanSlug)) {
      setError("Slug hanya boleh huruf kecil, angka, dan tanda hubung (2 hingga 32 karakter).");
      return;
    }
    if (cleanDesc.length < 10 || cleanDesc.length > 300) {
      setError("Deskripsi singkat wajib diisi antara 10 hingga 300 karakter.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/forum/communities", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: window.location.origin,
        },
        body: JSON.stringify({
          name: cleanName,
          slug: cleanSlug,
          description: cleanDesc,
          rules,
        }),
      });

      if (res.status === 401) {
        setError("Belum login untuk membuat komunitas.");
        return;
      }
      if (res.status === 403) {
        setError("Origin tidak cocok.");
        return;
      }
      if (res.status === 409) {
        setError(`Komunitas f/${cleanSlug} sudah ada. Gunakan slug lain.`);
        return;
      }
      if (res.status === 404) {
        setError("Endpoint buat komunitas (/api/forum/communities) belum tersedia di server.");
        return;
      }

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.message ?? "Gagal membuat komunitas.");
        return;
      }

      router.push(`/f/${body?.data?.slug ?? cleanSlug}`);
      router.refresh();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card space-y-6 rounded-2xl p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="community-name" className="text-[13px] font-medium text-ink">
              Nama Komunitas
            </label>
            <span className="font-mono text-[12px] tabular-nums text-muted">
              {name.trim().length}/50
            </span>
          </div>
          <input
            id="community-name"
            name="name"
            type="text"
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Misalnya Teknik Informatika"
            className={`${inputClass} mt-2`}
          />
        </div>

        <div>
          <label htmlFor="community-slug" className="block text-[13px] font-medium text-ink">
            Alamat Komunitas
          </label>
          <div className="mt-2 flex h-11 items-center rounded-xl border border-line-strong bg-surface px-4 focus-within:border-brand">
            <span className="font-mono text-[13px] text-muted">f/</span>
            <input
              id="community-slug"
              name="slug"
              type="text"
              maxLength={32}
              value={slug}
              onChange={(e) => setSlugDraft(toSlug(e.target.value))}
              placeholder="informatika"
              className="h-full w-full bg-transparent pl-1 font-mono text-[14px] text-ink placeholder:text-muted focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="community-description" className="text-[13px] font-medium text-ink">
            Deskripsi Singkat
          </label>
          <span className="font-mono text-[12px] tabular-nums text-muted">
            {description.trim().length}/300
          </span>
        </div>
        <textarea
          id="community-description"
          name="description"
          rows={3}
          maxLength={300}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan topik dan tujuan ruang diskusi ini agar calon anggota mudah memahami."
          className="mt-2 w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-[14px] leading-relaxed text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="community-rules" className="block text-[13px] font-medium text-ink">
          Aturan Komunitas (Opsional)
        </label>
        <textarea
          id="community-rules"
          name="rules"
          rows={4}
          value={rulesText}
          onChange={(e) => setRulesText(e.target.value)}
          placeholder="Tulis satu aturan per baris, maksimal 8 butir."
          className="mt-2 w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-[14px] leading-relaxed text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none"
        />
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <div className="flex items-center justify-end gap-3 border-t border-line pt-5">
        <Link
          href="/f"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-5 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover disabled:opacity-50"
        >
          {busy ? "Membuat..." : "Buat Komunitas"}
        </button>
      </div>
    </form>
  );
}
