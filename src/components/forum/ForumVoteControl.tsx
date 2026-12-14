"use client";

import { useState } from "react";
import { ArrowBigDown, ArrowBigUp } from "lucide-react";

export default function ForumVoteControl({
  postId,
  initialScore,
  initialVote = 0,
}: {
  postId: string;
  initialScore: number;
  initialVote?: 1 | -1 | 0;
  orientation?: "vertical" | "horizontal";
}) {
  const [score, setScore] = useState(initialScore);
  const [vote, setVote] = useState<1 | -1 | 0>(initialVote);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleVote(target: 1 | -1) {
    if (busy) return;
    setError(null);
    const nextVote: 1 | -1 | 0 = vote === target ? 0 : target;
    const delta = nextVote - vote;

    setBusy(true);
    try {
      const res = await fetch(`/api/forum/posts/${encodeURIComponent(postId)}/vote`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: window.location.origin,
        },
        body: JSON.stringify({ value: nextVote }),
      });

      if (res.status === 401) {
        setError("Belum login untuk memberi suara.");
        return;
      }

      if (res.status === 404) {
        setVote(nextVote);
        setScore((s) => s + delta);
        return;
      }

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.message ?? "Gagal menyimpan suara.");
        return;
      }

      setScore(typeof body?.data?.score === "number" ? body.data.score : score + delta);
      setVote((body?.data?.userVote ?? nextVote) as 1 | -1 | 0);
    } catch {
      setVote(nextVote);
      setScore((s) => s + delta);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div
        className={`inline-flex h-8 items-center rounded-full px-0.5 transition-colors duration-150 ${
          vote === 1
            ? "bg-brand/15 text-brand-ink"
            : vote === -1
              ? "bg-warm/15 text-warm"
              : "bg-chrome text-ink"
        }`}
      >
        <button
          type="button"
          onClick={() => void handleVote(1)}
          disabled={busy}
          aria-pressed={vote === 1}
          aria-label="Dukung naik postingan"
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-150 disabled:opacity-50 ${
            vote === 1
              ? "text-brand-ink hover:bg-brand/15"
              : "text-ink hover:bg-fill"
          }`}
        >
          <ArrowBigUp
            size={16}
            strokeWidth={1.75}
            className={vote === 1 ? "fill-current" : ""}
            aria-hidden="true"
          />
        </button>

        <span className="min-w-[2ch] px-1 text-center font-mono text-[12px] font-medium tabular-nums">
          {score}
        </span>

        <button
          type="button"
          onClick={() => void handleVote(-1)}
          disabled={busy}
          aria-pressed={vote === -1}
          aria-label="Dukung turun postingan"
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-150 disabled:opacity-50 ${
            vote === -1
              ? "text-warm hover:bg-warm/15"
              : "text-ink hover:bg-fill"
          }`}
        >
          <ArrowBigDown
            size={16}
            strokeWidth={1.75}
            className={vote === -1 ? "fill-current" : ""}
            aria-hidden="true"
          />
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[11px] text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}
