"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Select } from "@/components/ui/Select";
import type { ForumCategory, ForumCommunity } from "@/lib/forum-data";

const inputClass =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-4 text-[14px] text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none";

export default function PostForm({
  categories,
  communities,
  defaultCommunity = "",
}: {
  categories: ForumCategory[];
  communities: ForumCommunity[];
  defaultCommunity?: string;
}) {
  const router = useRouter();
  const [community, setCommunity] = useState(
    communities.some((c) => c.slug === defaultCommunity) ? defaultCommunity : "",
  );
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!community) {
      setError("Pilih komunitas f/ tujuan postingan terlebih dahulu.");
      return;
    }
    if (!title.trim() || title.trim().length > 200) {
      setError("Judul wajib diisi maksimal 200 karakter.");
      return;
    }
    if (!content.trim() || content.trim().length > 10000) {
      setError("Isi postingan wajib diisi maksimal 10000 karakter.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/forum/posts", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: window.location.origin,
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          ...(category ? { category } : {}),
          community,
          isAnonymous,
        }),
      });

      if (res.status === 401) {
        setError("Belum login untuk menerbitkan postingan.");
        return;
      }

      if (res.status === 403) {
        setError("Origin tidak cocok.");
        return;
      }

      if (res.status === 404) {
        setError("Endpoint terbitkan postingan (/api/forum/posts) belum tersedia di server.");
        return;
      }

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.message ?? "Gagal menerbitkan postingan.");
        return;
      }

      if (body?.data?.id) {
        router.push(`/forum/${body.data.id}`);
        router.refresh();
      }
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
          <label htmlFor="forum-community" className="block text-[13px] font-medium text-ink">
            Komunitas
          </label>
          <Select
            id="forum-community"
            name="community"
            value={community}
            onValueChange={setCommunity}
            placeholder="Pilih komunitas f/"
            className="mt-2"
            options={communities.map((c) => ({
              value: c.slug,
              label: `f/${c.slug} (${c.name})`,
            }))}
          />
        </div>

        <div>
          <label htmlFor="forum-category" className="block text-[13px] font-medium text-ink">
            Flair Topik (Opsional)
          </label>
          <Select
            id="forum-category"
            name="category"
            value={category}
            onValueChange={setCategory}
            placeholder="Tanpa flair"
            className="mt-2"
            options={[
              { value: "", label: "Tanpa flair" },
              ...categories.map((c) => ({
                value: c.slug,
                label: c.name,
              })),
            ]}
          />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="forum-title" className="text-[13px] font-medium text-ink">
            Judul Postingan
          </label>
          <span className="font-mono text-[12px] tabular-nums text-muted">
            {title.trim().length}/200
          </span>
        </div>
        <input
          id="forum-title"
          name="title"
          type="text"
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Tulis judul diskusi yang ringkas dan jelas"
          className={`${inputClass} mt-2`}
        />
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="forum-content" className="text-[13px] font-medium text-ink">
            Isi Diskusi
          </label>
          <span className="font-mono text-[12px] tabular-nums text-muted">
            {content.trim().length}/10000
          </span>
        </div>
        <textarea
          id="forum-content"
          name="content"
          rows={8}
          maxLength={10000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Uraikan pertanyaan, pengalaman, atau usulan Anda secara jelas."
          className="mt-2 w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-[14px] leading-relaxed text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none"
        />
      </div>

      <label
        htmlFor="forum-anonymous"
        className="flex w-fit cursor-pointer items-center gap-2.5 text-[13px] text-ink"
      >
        <input
          id="forum-anonymous"
          name="isAnonymous"
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-4 w-4 rounded border-line-strong accent-brand"
        />
        Posting anonim
      </label>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <p className="text-[12px] text-muted">
          {isAnonymous
            ? "Postingan tampil sebagai Anonim dan nama Anda tidak ditampilkan."
            : "Postingan tampil dengan nama tampilan Anda."}
        </p>
        <div className="flex items-center gap-3">
          <Link
            href={defaultCommunity ? `/f/${defaultCommunity}` : "/forum"}
            className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-5 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover disabled:opacity-50"
          >
            {busy ? "Menerbitkan..." : "Terbitkan"}
          </button>
        </div>
      </div>
    </form>
  );
}
