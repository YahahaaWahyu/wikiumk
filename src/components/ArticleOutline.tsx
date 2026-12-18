"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { scrollToTarget } from "@/engine";
import { categoryDotClass } from "@/lib/data";

interface HeadingItem {
  id: string;
  text: string;
  level: 2 | 3;
}

interface OutlineMeta {
  categoryName: string;
  categorySlug: string;
  authorName: string;
  createdAt: string;
  readCount: number;
  readMinutes: number;
}

export default function ArticleOutline({
  slug,
  meta,
}: {
  slug?: string;
  meta?: OutlineMeta;
}) {
  const [items, setItems] = useState<HeadingItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [copied, setCopied] = useState(false);
  const [readCount, setReadCount] = useState<number | undefined>(meta?.readCount);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetch(`/api/articles/${encodeURIComponent(slug)}/read`, { method: "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((body: { data?: { readCount?: number } } | null) => {
        if (active && typeof body?.data?.readCount === "number") {
          setReadCount(body.data.readCount);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    const prose = document.getElementById("article-prose");
    if (!prose) return;

    const nodes = Array.from(prose.querySelectorAll<HTMLHeadingElement>("h2[id], h3[id]"));
    const collected: HeadingItem[] = nodes
      .map((el) => ({
        id: el.id,
        text: (el.textContent ?? "").trim(),
        level: (el.tagName === "H3" ? 3 : 2) as 2 | 3,
      }))
      .filter((h) => h.text.length > 0);

    const frame = requestAnimationFrame(() => {
      setItems(collected);
      if (collected[0]) setActiveId(collected[0].id);
    });

    if (collected.length < 2) {
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible?.target.id) {
          setActiveId(visible.target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 },
    );

    nodes.forEach((n) => observer.observe(n));

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Abaikan kegagalan clipboard pada konteks terbatas
    }
  }

  return (
    <aside className="space-y-4">
      <div className="space-y-4 xl:sticky xl:top-24">
        {items.length >= 2 && (
          <div className="rounded-2xl border border-line bg-surface/80 p-5">
            <p className="text-[12px] font-medium text-muted">Daftar Isi</p>
            <nav aria-label="Daftar isi artikel" className="mt-3 flex flex-col gap-1">
              {items.map((item) => {
                const active = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    data-no-transition
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToTarget(`#${item.id}`);
                      history.replaceState(null, "", `#${item.id}`);
                    }}
                    className={`rounded-lg py-2 pr-2 text-[13px] leading-snug transition-colors duration-150 ${
                      item.level === 3 ? "pl-5" : "pl-3"
                    } ${
                      active
                        ? "bg-fill font-medium text-ink"
                        : "text-muted hover:bg-chrome hover:text-ink"
                    }`}
                  >
                    {item.text}
                  </a>
                );
              })}
            </nav>
          </div>
        )}

        {meta && (
          <div className="surface-card rounded-2xl p-5">
            <p className="text-[12px] font-medium text-muted">Ringkasan Dokumen</p>
            <dl className="mt-3 space-y-3 text-[13px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Penulis</dt>
                <dd className="truncate font-medium text-ink">{meta.authorName}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Terbit</dt>
                <dd className="font-mono text-[12px] tabular-nums text-ink">{meta.createdAt}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Estimasi</dt>
                <dd className="font-mono text-[12px] tabular-nums text-ink">
                  {meta.readMinutes} menit
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted">Dibaca</dt>
                <dd className="font-mono text-[12px] tabular-nums text-ink">
                  {(readCount ?? meta.readCount).toLocaleString("id-ID")} kali
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-col gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={copyUrl}
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-line bg-chrome px-3 text-[12px] font-medium text-ink transition-[background-color,border-color] duration-150 hover:border-line-strong hover:bg-fill"
              >
                {copied ? (
                  <>
                    <Check size={14} strokeWidth={1.8} className="text-brand-ink" aria-hidden="true" />
                    <span>Tautan tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy size={14} strokeWidth={1.6} aria-hidden="true" />
                    <span>Salin tautan artikel</span>
                  </>
                )}
              </button>
              <Link
                href={`/beranda?category=${meta.categorySlug}`}
                className="group inline-flex h-9 w-full items-center justify-between rounded-xl px-3 text-[12px] font-medium text-brand-ink transition-colors duration-150 hover:bg-chrome"
              >
                <span className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${categoryDotClass(meta.categorySlug)}`}
                    aria-hidden="true"
                  />
                  Semua di {meta.categoryName}
                </span>
                <ArrowRight
                  size={14}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
