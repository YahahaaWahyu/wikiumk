"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { ForumComment } from "@/lib/forum-data";

export default function CommentForm({
  postId,
  parentId = null,
  onDone,
  onAdded,
  placeholder = "Tulis tanggapan Anda...",
}: {
  postId: string;
  parentId?: string | null;
  onDone?: () => void;
  onAdded?: (comment: ForumComment) => void;
  placeholder?: string;
}) {
  const router = useRouter();
  const [content, setContent] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const trimmed = content.trim();
    if (trimmed.length < 1 || trimmed.length > 2000) {
      setError("Komentar wajib diisi antara 1 hingga 2000 karakter.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/forum/posts/${encodeURIComponent(postId)}/comments`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: window.location.origin,
        },
        body: JSON.stringify({
          content: trimmed,
          isAnonymous,
          ...(parentId ? { parentId } : {}),
        }),
      });

      if (res.status === 401) {
        setError("Belum login untuk berkomentar.");
        return;
      }

      if (res.status === 404) {
        onAdded?.({
          id: `local-${Date.now()}`,
          postId,
          parentId,
          content: trimmed,
          authorName: null,
          createdAt: new Date().toISOString(),
        });
        setContent("");
        onDone?.();
        return;
      }

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.message ?? "Gagal mengirim komentar.");
        return;
      }

      setContent("");
      if (body?.data) onAdded?.(body.data as ForumComment);
      onDone?.();
      router.refresh();
    } catch {
      setError("Gagal menghubungi server.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <textarea
          rows={parentId ? 3 : 4}
          maxLength={2000}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          aria-label={parentId ? "Tulis balasan komentar" : "Tulis komentar"}
          className="w-full rounded-xl border border-line-strong bg-surface px-4 py-3 text-[14px] leading-relaxed text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none"
        />
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[12px] tabular-nums text-muted">
            {content.trim().length}/2000
          </span>
          <div className="flex items-center gap-2">
            {onDone && (
              <button
                type="button"
                onClick={onDone}
                className="inline-flex h-9 items-center justify-center rounded-lg px-3 text-[13px] font-medium text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              disabled={busy}
              className="inline-flex h-9 items-center justify-center rounded-xl bg-brand px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover disabled:opacity-50"
            >
              {busy ? "Mengirim..." : "Kirim"}
            </button>
          </div>
        </div>
      </div>

      <label className="flex w-fit cursor-pointer items-center gap-2 text-[12px] text-muted">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-3.5 w-3.5 rounded border-line-strong accent-brand"
        />
        Komentar anonim
      </label>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[13px] text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}
    </form>
  );
}
