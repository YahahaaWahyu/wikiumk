"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import Reveal from "@/components/Reveal";
import { PER_PAGE, type ArticleSummary } from "@/lib/data";

type CardArticle = ArticleSummary & { readCount: number };

export default function ArticleBrowser({ articles }: { articles: CardArticle[] }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const term = query.trim().toLowerCase();
  const filtered = term
    ? articles.filter(
        (a) =>
          a.title.toLowerCase().includes(term) ||
          a.summary.toLowerCase().includes(term)
      )
    : articles;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const popular = [...articles]
    .sort((a, b) => b.readCount - a.readCount)
    .slice(0, 5);

  const firstQuery = useRef(true);

  // Saat pita sudah nempel (sticky) dan user mengetik, langsung bawa hasil ke atas
  // supaya "Artikel tidak ditemukan" dll terlihat tanpa scroll manual.
  useEffect(() => {
    if (firstQuery.current) {
      firstQuery.current = false;
      return;
    }
    const bar = document.getElementById("pita-search");
    // top-16 = 64px: hanya scroll kalau pita sedang menempel di bawah navbar
    if (bar && Math.abs(bar.getBoundingClientRect().top - 64) < 2) {
      document.getElementById("hasil")?.scrollIntoView({ behavior: "instant" });
    }
  }, [query]);

  function goToPage(p: number) {
    setPage(p);
    document.getElementById("artikel")?.scrollIntoView();
  }

  return (
    <>
      <div className="relative z-10">
        <h1 className="text-[28px] font-semibold leading-9 sm:text-[40px] sm:leading-[48px]">
          Artikel Wiki
        </h1>
        <p className="mt-3 text-[13px] leading-5 text-muted">
          Informasi akademik dan kegiatan mahasiswa Universitas Muria Kudus
        </p>
      </div>

      {/* Pita toolbar full-bleed, menempel di bawah navbar supaya konten lewat di baliknya */}
      <div
        id="pita-search"
        className="sticky top-16 z-40 -mx-4 mt-4 border-b border-line bg-paper px-4 py-3 lg:-mx-[120px] lg:px-[120px]"
      >
        {/* Selebar kolom grid kartu — di desktop menepi dari sidebar populer (300 + gap 32) */}
        <div className="relative w-full lg:pr-[332px]">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted"
            strokeWidth={1.5}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Cari artikel"
            aria-label="Cari artikel"
            className="h-10 w-full rounded-lg border border-line bg-paper pl-10 pr-4 text-[13px] placeholder:text-muted"
          />
        </div>
      </div>

      {/* scroll-mt: navbar 64 + pita sticky ~64, jadi hasil tepat di bawah pita */}
      <div
        id="hasil"
        className="relative z-10 mt-12 flex scroll-mt-32 flex-col gap-6 lg:flex-row lg:gap-8"
      >
        <div className="min-w-0 flex-1">
          {visible.length === 0 ? (
            <p className="text-[13px] text-muted">Artikel tidak ditemukan</p>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((article, idx) => (
                <Reveal
                  key={article.slug}
                  delayMs={(idx % 3) * 75}
                  className={idx === 0 ? "h-full sm:col-span-2 lg:col-span-3" : "h-full"}
                >
                  <ArticleCard
                    article={article}
                    featured={idx === 0}
                    tall={idx % 4 === 0 && idx !== 0}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </div>

        <aside className="order-first w-full shrink-0 lg:order-none lg:sticky lg:top-[144px] lg:self-start lg:w-[300px]">
          <Reveal>
            <h2 className="text-[15px] font-medium leading-5">Artikel Populer</h2>
          </Reveal>
          <ol className="mt-4 space-y-4">
            {popular.map((article, idx) => (
              <li
                key={article.slug}
                className="border-b border-line/50 pb-4 last:border-0 last:pb-0"
              >
                <Reveal delayMs={idx * 75}>
                  <div className="flex gap-3">
                    <span className="w-5 shrink-0 text-[13px] font-medium tabular-nums text-muted">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/artikel/${article.slug}`}
                        className="block text-[13px] font-medium leading-5 text-ink hover:underline"
                      >
                        {article.title}
                      </Link>
                      <span className="mt-1 block font-mono text-[12px] leading-4 tabular-nums text-muted">
                        {article.readCount} dibaca
                      </span>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </aside>
      </div>

      <div className="relative z-10 mt-20 lg:pr-[332px]">
        <Pagination
          page={current}
          totalPages={totalPages}
          onPage={goToPage}
          label="Halaman artikel"
        />
      </div>
    </>
  );
}
