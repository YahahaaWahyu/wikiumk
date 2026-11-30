"use client";

import { useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import Reveal from "@/components/Reveal";
import { categories, type ArticleSummary } from "@/lib/data";

type CardArticle = ArticleSummary & { readCount?: number };

const PER_PAGE = 9;

export default function CategoryTabs({ articles }: { articles: CardArticle[] }) {
  const [active, setActive] = useState("");
  const [page, setPage] = useState(1);

  const filtered = active
    ? articles.filter((a) => a.category.slug === active)
    : articles;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  function goToTab(slug: string) {
    setActive(active === slug ? "" : slug);
    setPage(1);
    document.getElementById("kategori")?.scrollIntoView({ behavior: "smooth" });
  }

  function goToPage(p: number) {
    setPage(p);
    document.getElementById("kategori")?.scrollIntoView({ behavior: "smooth" });
  }

  const filterItems = [
    { slug: "", name: "Semua", count: articles.length },
    ...categories.map((c) => ({ slug: c.slug, name: c.name, count: c.articleCount })),
  ];

  return (
    <>
      <nav
        aria-label="Kategori"
        className="mt-10 flex flex-nowrap items-center gap-x-1 gap-y-2 overflow-x-auto border-b border-line pb-3 text-[13px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {filterItems.map((c) => {
          const isActive = active === c.slug;
          return (
            <button
              key={c.slug || "semua"}
              type="button"
              onClick={() => goToTab(c.slug)}
              aria-current={isActive ? "page" : undefined}
              className={[
                "flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 transition-colors",
                isActive
                  ? "bg-fill font-medium text-ink"
                  : "text-muted hover:bg-fill hover:text-ink",
              ].join(" ")}
            >
              {c.name}
              <span
                className={[
                  "text-[11px] leading-none",
                  isActive ? "text-muted" : "opacity-70",
                ].join(" ")}
              >
                {c.count}
              </span>
            </button>
          );
        })}
      </nav>

      {filtered.length === 0 ? (
        <p className="mt-10 text-[13px] text-muted">
          Belum ada artikel pada kategori ini.
        </p>
      ) : (
        <>
          <div className="mt-10 columns-1 gap-6 sm:columns-2 lg:columns-3">
            {visible.map((article, idx) => (
              <Reveal
                key={article.slug}
                delayMs={(idx % 3) * 75}
                className="mb-6 break-inside-avoid"
              >
                <ArticleCard article={article} />
              </Reveal>
            ))}
          </div>

          <div className="mt-16">
            <Pagination page={current} totalPages={totalPages} onPage={goToPage} />
          </div>
        </>
      )}
    </>
  );
}
