"use client";

import { useEffect, useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import Reveal from "@/components/Reveal";
import { PER_PAGE, type ArticleSummary } from "@/lib/data";

type CardArticle = ArticleSummary & { readCount?: number };

export default function CategoryTabs({
  articles,
  categories,
}: {
  articles: CardArticle[];
  categories: { slug: string; name: string; articleCount: number }[];
}) {
  const [active, setActive] = useState("");
  const [page, setPage] = useState(1);

  // Breadcrumb artikel menaut ke /beranda?category=slug — auto-select tab + langsung ke section kategori
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("category");
    if (c && categories.some((x) => x.slug === c)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sinkron URL → tab sekali saat mount, bukan cascading render
      setActive(c);
      // Instant (bukan smooth) karena ini landing dari halaman lain, bukan klik tab di tempat
      document.getElementById("kategori")?.scrollIntoView({ behavior: "instant" });
    }
  }, [categories]);

  const filtered = active
    ? articles.filter((a) => a.category.slug === active)
    : articles;

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  function goToTab(slug: string) {
    setActive(active === slug ? "" : slug);
    setPage(1);
    document.getElementById("kategori")?.scrollIntoView();
  }

  function goToPage(p: number) {
    setPage(p);
    document.getElementById("kategori")?.scrollIntoView();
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
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 transition-colors duration-150",
                isActive
                  ? "bg-brand font-medium text-white"
                  : "text-muted hover:bg-fill hover:text-ink",
              ].join(" ")}
            >
              {c.name}
              <span
                className={[
                  "text-[12px] leading-none tabular-nums",
                  isActive ? "text-white/75" : "opacity-70",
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
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((article, idx) => (
              <Reveal
                key={article.slug}
                delayMs={(idx % 3) * 75}
                className={idx === 0 ? "h-full sm:col-span-2 lg:col-span-3" : "h-full"}
              >
                <ArticleCard article={article} featured={idx === 0} />
              </Reveal>
            ))}
          </div>

          <div className="mt-16">
            <Pagination
              page={current}
              totalPages={totalPages}
              onPage={goToPage}
              label="Halaman kategori"
            />
          </div>
        </>
      )}
    </>
  );
}
