"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

export function CodeBlock({
  children,
  rawText,
}: {
  children: ReactNode;
  rawText: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="relative my-6 overflow-hidden rounded-xl border border-line bg-chrome/60 [&_pre]:overflow-x-auto [&_pre]:p-4 [&_pre]:pr-12 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre]:leading-[1.6]">
      <button
        type="button"
        onClick={() => {
          navigator.clipboard.writeText(rawText.trimEnd()).then(() => setCopied(true));
        }}
        aria-label={copied ? "Kode tersalin" : "Salin kode"}
        className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
      >
        {copied ? (
          <Check size={15} strokeWidth={1.6} aria-hidden="true" />
        ) : (
          <Copy size={15} strokeWidth={1.6} aria-hidden="true" />
        )}
      </button>
      {children}
    </div>
  );
}
