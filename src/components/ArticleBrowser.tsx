"use client";

import Link from "next/link";
import { useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import Reveal from "@/components/Reveal";
import ScrollMotionBlur from "@/components/ScrollMotionBlur";
import type { ArticleSummary } from "@/lib/data";

type CardArticle = ArticleSummary & { readCount: number };

const PER_PAGE = 9;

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

  function goToPage(p: number) {
    setPage(p);
    document.getElementById("artikel")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <ScrollMotionBlur>
        <div className="relative z-10">
          <Reveal>
            <h1 className="text-center text-5xl font-bold sm:text-6xl">Artikel Wiki</h1>
            <p className="mt-3 text-center text-[13px] leading-4 text-muted">
              Informasi akademik dan kegiatan mahasiswa Universitas Muria Kudus.
            </p>
          </Reveal>
        </div>
      </ScrollMotionBlur>

      <div className="sticky top-16 z-40 mt-4 py-2 pointer-events-none">
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Cari artikel..."
          aria-label="Cari artikel"
          className="pointer-events-auto mx-auto block h-10 w-full max-w-xl rounded-md border border-line bg-paper px-4 text-[13px] placeholder:text-muted"
        />
      </div>

      <ScrollMotionBlur>
        <div className="relative z-10">
          <div className="mt-12 flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
            <div className="min-w-0 flex-1">
              {visible.length === 0 ? (
                <p className="text-[13px] text-muted">Artikel tidak ditemukan</p>
              ) : (
                <div className="columns-1 gap-6 sm:columns-2 xl:columns-3">
                  {visible.map((article, idx) => (
                    <div key={article.slug} className="mb-6 break-inside-avoid">
                      <Reveal delayMs={(idx % 3) * 75}>
                        <ArticleCard article={article} tall={idx % 4 === 0} />
                      </Reveal>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-20">
                <Pagination page={current} totalPages={totalPages} onPage={goToPage} />
              </div>
            </div>

            <aside className="order-first w-full shrink-0 lg:order-none lg:w-[300px]">
              <div className="liquid-glass rounded-[14px] p-6 lg:sticky lg:top-24">
                <Reveal>
                  <h2 className="text-[15px] font-bold leading-[18px]">
                    Artikel Populer
                  </h2>
                </Reveal>
                <ol className="mt-4 space-y-4">
                  {popular.map((article, idx) => (
                    <li
                      key={article.slug}
                      className="border-b border-line/50 pb-4 last:border-0 last:pb-0"
                    >
                      <Reveal delayMs={idx * 75}>
                        <div className="flex gap-3">
                          <span className="w-5 shrink-0 text-[13px] font-bold text-muted">
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/artikel/${article.slug}`}
                              className="block text-[13px] font-medium leading-5 text-ink hover:underline"
                            >
                              {article.title}
                            </Link>
                            <span className="mt-1 block text-[11px] leading-[13px] text-muted">
                              {article.readCount} dibaca
                            </span>
                          </div>
                        </div>
                      </Reveal>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </ScrollMotionBlur>
    </>
  );
}
