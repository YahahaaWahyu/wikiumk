"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { categoryChipClass, formatDate, type ArticleDetail } from "@/lib/data";

/** Ambil N artikel mulai dari offset, cycling kalau kurang */
function makeCol(articles: ArticleDetail[], offset: number, count: number) {
  if (articles.length === 0) return [];
  return Array.from({ length: count }, (_, i) => articles[(offset + i) % articles.length]);
}

function MarqueeCard({
  article,
  cardId,
  active,
}: {
  article: ArticleDetail;
  cardId: string;
  active: boolean;
}) {
  return (
    // mb-4 bagian dari "unit" card — spacing KONSISTEN di seam loop → no jump
    <div className="mb-4">
      {/* Kartu murni tampilan, tidak ada link ke artikel */}
      <div
        data-card-id={cardId}
        className={`relative block w-[240px] overflow-hidden rounded-xl p-[2.5px] text-left transition-[transform,box-shadow] duration-200 ease-out
                   ${
                     active
                       ? "z-20 -translate-y-1 scale-[1.04] bg-fill shadow-[0_10px_28px_rgba(0,0,0,0.18)]"
                       : "bg-fill/80 shadow-[0_4px_16px_rgba(0,0,0,0.08)] dark:shadow-none"
                   }`}
      >
        {/* Animasi cahaya muter di border saat kartu lagi nge-pop */}
        {active && (
          <span
            aria-hidden
            data-beam
            className="pointer-events-none absolute left-1/2 top-1/2 block h-[400px] w-[400px]"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, var(--color-brand) 45deg, var(--beam-color) 50deg, transparent 100deg, transparent 180deg, var(--color-brand) 225deg, var(--beam-color) 230deg, transparent 310deg, transparent 360deg)",
              animation: "border-spin 1.8s linear infinite",
            }}
          />
        )}

        <div className="relative rounded-[9.5px] bg-white p-4 transition-colors duration-200 dark:bg-chrome">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${categoryChipClass(article.category.slug)}`}
            >
              {article.category.name}
            </span>
            <span className="text-[11px] text-muted">{article.readCount} dibaca</span>
          </div>
          <h3 className="mt-2.5 line-clamp-2 text-[14px] font-semibold leading-snug text-ink">
            {article.title}
          </h3>
          <p className="mt-2 text-[11px] text-muted">
            {article.author.name} · {formatDate(article.createdAt)}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function HeroMarquee({ articles }: { articles: ArticleDetail[] }) {
  const mousePos = useRef<{ x: number; y: number } | null>(null);
  const [tracking, setTracking] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  // 15 item per kolom; karena posisi top-aligned (-top-[300px]), 1 set (~1900px) selalu nutup layar penuh
  const cols = useMemo(
    () => [
      { items: makeCol(articles, 0, 15), duration: "50s", reverse: false },
      { items: makeCol(articles, 8, 15), duration: "62s", reverse: true },
      { items: makeCol(articles, 3, 15), duration: "55s", reverse: false },
      { items: makeCol(articles, 11, 15), duration: "58s", reverse: true },
      { items: makeCol(articles, 6, 15), duration: "52s", reverse: false },
      { items: makeCol(articles, 14, 15), duration: "65s", reverse: true },
    ],
    [articles],
  );

  useEffect(() => {
    if (!tracking) return;
    let rafId = 0;
    let lastId: string | null = null;

    // Hit-test tiap frame supaya saat kursor diam, kartu yang lewat di bawahnya ikut nge-pop
    const tick = () => {
      const pos = mousePos.current;
      if (pos) {
        const el = document.elementFromPoint(pos.x, pos.y);
        const card = el?.closest<HTMLElement>("[data-card-id]");
        const nextId = card?.dataset.cardId ?? null;
        if (nextId !== lastId) {
          lastId = nextId;
          setActiveId(nextId);
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [tracking]);

  return (
    <section
      onMouseMove={(e) => {
        mousePos.current = { x: e.clientX, y: e.clientY };
        if (!tracking) setTracking(true);
      }}
      onMouseLeave={() => {
        mousePos.current = null;
        setTracking(false);
        setActiveId(null);
      }}
      className="relative h-svh overflow-hidden bg-paper text-ink"
    >
      {/* Marquee kartu miring, scroll vertikal terus menerus, nge-pop ngikutin kursor, tanpa link ke artikel */}
      {/* aria-hidden karena kartu murni dekoratif, kalau tidak pembaca layar mendengar ratusan judul sebelum h1 */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 -top-[300px] bottom-0 flex items-start justify-center overflow-visible"
      >
        <div className="flex gap-3" style={{ transform: "rotate(-12deg) scale(1.2)", transformOrigin: "center top" }}>
          {cols.map((col, idx) => {
            const doubled = [...col.items, ...col.items];
            const isColActive = activeId?.startsWith(`col${idx}-`) ?? false;
            return (
              <div key={idx} className={`relative flex flex-col ${isColActive ? "z-30" : ""}`}>
                <div
                  data-marquee
                  className="flex flex-col will-change-transform"
                  style={{
                    animation: `${col.reverse ? "marquee-down" : "marquee-up"} ${col.duration} linear infinite`,
                  }}
                >
                  {doubled.map((article, i) => {
                    const cardId = `col${idx}-${i}`;
                    return (
                      <MarqueeCard
                        key={cardId}
                        cardId={cardId}
                        article={article}
                        active={activeId === cardId}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gradient overlay — pointer-events-none supaya kartu di belakangnya tetap bisa di-hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-paper via-paper/75 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-paper/90 via-transparent to-paper/35"
      />

      {/* Hero Content — pointer-events-none di container, pointer-events-auto di blok teks supaya area lain tembus ke kartu */}
      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-end px-6 pb-16 lg:px-[120px] lg:pb-24">
        <div className="pointer-events-auto w-fit">
          {/* -mb: netralkan padding bawah SVG (33% tinggi frame) biar jarak ke deskripsi sama kayak judul teks dulu */}
          <h1 className="-mb-10 max-w-xl sm:-mb-14">
            {/* Logo SVG tidak diolah next/image, jadi img biasa yang dipakai. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo-wikiumk-fix.svg" alt="Wiki UMK" className="block h-36 w-auto dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo-dark.svg" alt="" aria-hidden className="hidden h-36 w-auto dark:block" />
          </h1>

          <p className="mt-3 max-w-md text-[15px] leading-relaxed text-muted">
            Kumpulan artikel terbaru, panduan akademik, dan informasi kegiatan mahasiswa Universitas Muria Kudus.
          </p>

          <div className="mt-8">
            <Link
              href="/beranda"
              className="inline-flex h-11 items-center justify-center rounded-md bg-dark px-7 text-[14px] font-semibold text-paper transition-opacity hover:opacity-80"
            >
              Jelajahi Artikel
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
