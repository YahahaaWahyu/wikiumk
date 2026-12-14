"use client";

import { useState } from "react";

export default function JoinButton({
  slug,
  joinedAwal,
  memberCountAwal,
  showCount = true,
}: {
  slug: string;
  joinedAwal: boolean;
  memberCountAwal: number;
  showCount?: boolean;
}) {
  const [joined, setJoined] = useState(joinedAwal);
  const [memberCount, setMemberCount] = useState(memberCountAwal);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const res = await fetch(`/api/forum/communities/${encodeURIComponent(slug)}/join`, {
        method: "POST",
        headers: { origin: window.location.origin },
      });

      if (res.status === 401) {
        setError("Belum login untuk bergabung.");
        return;
      }

      if (res.status === 404) {
        const next = !joined;
        setJoined(next);
        setMemberCount((c) => Math.max(0, c + (next ? 1 : -1)));
        return;
      }

      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError(body?.message ?? "Gagal memperbarui keanggotaan.");
        return;
      }

      const nextJoined = Boolean(body?.data?.joined);
      setJoined(nextJoined);
      if (typeof body?.data?.memberCount === "number") {
        setMemberCount(body.data.memberCount);
      }
    } catch {
      const next = !joined;
      setJoined(next);
      setMemberCount((c) => Math.max(0, c + (next ? 1 : -1)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-3">
        {showCount && (
          <span className="font-mono text-[12px] tabular-nums text-muted">
            {memberCount.toLocaleString("id-ID")} anggota
          </span>
        )}
        <button
          type="button"
          onClick={() => void handleToggle()}
          disabled={busy}
          className={`inline-flex h-10 items-center justify-center rounded-xl px-4 text-[13px] font-medium transition-colors duration-150 disabled:opacity-50 ${
            joined
              ? "border border-line bg-surface text-ink hover:bg-fill"
              : "bg-brand text-white hover:bg-brand-hover"
          }`}
        >
          {busy ? "..." : joined ? "Keluar" : "Gabung"}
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
