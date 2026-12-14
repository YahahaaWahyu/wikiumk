"use client";

import { useState } from "react";
import { Check, Forward } from "lucide-react";

export default function ForumShareButton({
  postId,
  title,
}: {
  postId: string;
  title: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleShare() {
    const url = `${window.location.origin}/forum/${encodeURIComponent(postId)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Lanjutkan ke salin tautan bila dialog dibatalkan atau tidak didukung
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Abaikan bila clipboard tidak tersedia
    }
  }

  return (
    <button
      type="button"
      onClick={() => void handleShare()}
      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-chrome px-3 text-[12px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
    >
      {copied ? (
        <Check size={15} strokeWidth={1.75} className="text-brand-ink" aria-hidden="true" />
      ) : (
        <Forward size={15} strokeWidth={1.6} aria-hidden="true" />
      )}
      <span>{copied ? "Disalin" : "Bagikan"}</span>
    </button>
  );
}
