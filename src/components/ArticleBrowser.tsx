"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowDownAZ,
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  Calendar,
  CalendarDays,
  Check,
  LayoutGrid,
  List as ListIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  TrendingUp,
  X,
  type LucideIcon,
} from "lucide-react";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import { scrollToTarget } from "@/engine";
import {
  categoryDotClass,
  type ArticleSummary,
  type Category,
} from "@/lib/data";

const BROWSER_PAGE_SIZE = 9;

type CardArticle = ArticleSummary & { readCount: number };
type SortKey = "terbaru" | "terlama" | "populer" | "judul";
type ViewMode = "grid" | "list";

const SORT_ITEMS: { value: SortKey; label: string; Ikon: LucideIcon }[] = [
  { value: "terbaru", label: "Terbaru", Ikon: ArrowDownWideNarrow },
  { value: "terlama", label: "Terlama", Ikon: ArrowUpWideNarrow },
  { value: "populer", label: "Paling dibaca", Ikon: TrendingUp },
  { value: "judul", label: "Judul A-Z", Ikon: ArrowDownAZ },
];

export default function ArticleBrowser({
  articles,
  categories,
}: {
  articles: CardArticle[];
  categories: Category[];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [category, setCategory] = useState(() => searchParams.get("category") ?? "");
  const [waktu, setWaktu] = useState("");
  const [sort, setSort] = useState<SortKey>("terbaru");
  const [view, setView] = useState<ViewMode>("grid");
  const [page, setPage] = useState(1);
  const [sheetOpen, setSheetOpen] = useState(false);

  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const term = query.trim().toLowerCase();

  function matches(a: CardArticle, skipCategory = false) {
    if (!skipCategory && category && a.category.slug !== category) return false;
    if (waktu && a.createdAt.slice(0, 4) !== waktu) return false;
    if (!term) return true;
    return (
      a.title.toLowerCase().includes(term) ||
      a.summary.toLowerCase().includes(term) ||
      a.category.name.toLowerCase().includes(term)
    );
  }

  const filtered = articles.filter((a) => matches(a));

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "terlama") return a.createdAt.localeCompare(b.createdAt);
    if (sort === "populer") return b.readCount - a.readCount;
    if (sort === "judul") return a.title.localeCompare(b.title, "id");
    return b.createdAt.localeCompare(a.createdAt);
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / BROWSER_PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const visible = sorted.slice(
    (current - 1) * BROWSER_PAGE_SIZE,
    current * BROWSER_PAGE_SIZE,
  );

  const popular = [...articles].sort((a, b) => b.readCount - a.readCount).slice(0, 5);
  const tahunList = [...new Set(articles.map((a) => a.createdAt.slice(0, 4)))]
    .sort()
    .reverse();

  const baseMatches = articles.filter((a) => matches(a, true));
  const filterItems = [
    { slug: "", name: "Semua artikel", count: baseMatches.length },
    ...categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      count: baseMatches.filter((a) => a.category.slug === c.slug).length,
    })),
  ];

  const hasFilters = Boolean(category || waktu || term || sort !== "terbaru");
  const activeFilterCount = (waktu ? 1 : 0) + (sort !== "terbaru" ? 1 : 0);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSheetOpen(false);
        filterButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  function resetAll() {
    setQuery("");
    setCategory("");
    setWaktu("");
    setSort("terbaru");
    setPage(1);
  }

  function goToPage(p: number) {
    setPage(p);
    scrollToTarget("#katalog-hasil");
  }

  return (
    <div className="mx-auto w-full max-w-[1380px] px-4 pt-6 pb-20 sm:px-6 lg:px-10">
      {/* Header ruang kerja */}
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-brand-ink">Direktori Pengetahuan</p>
          <h1 className="mt-1.5 font-serif text-[34px] leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px]">
            Jelajah Artikel
          </h1>
          <p className="mt-2 font-mono text-[13px] tabular-nums text-muted">
            Menampilkan {sorted.length} dari {articles.length} dokumen kampus
          </p>
        </div>

        {/* Pengalih mode tampilan bergaya Apple HIG segmented control */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div
            role="group"
            aria-label="Mode tampilan"
            className="inline-flex rounded-xl border border-line bg-chrome/80 p-1"
          >
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-[background-color,border-color,color,transform] duration-150 ${
                view === "grid"
                  ? "border-transparent bg-surface text-ink shadow-sm hover:-translate-y-px hover:border-line-strong hover:bg-fill/80"
                  : "border-transparent text-muted hover:-translate-y-px hover:bg-surface/80 hover:text-ink"
              }`}
            >
              <LayoutGrid size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Kartu</span>
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-[13px] font-medium transition-[background-color,border-color,color,transform] duration-150 ${
                view === "list"
                  ? "border-transparent bg-surface text-ink shadow-sm hover:-translate-y-px hover:border-line-strong hover:bg-fill/80"
                  : "border-transparent text-muted hover:-translate-y-px hover:bg-surface/80 hover:text-ink"
              }`}
            >
              <ListIcon size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Daftar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bilah pencarian dan filter ringkas untuk ponsel dan tablet */}
      <div className="mt-5 flex flex-col gap-3 lg:hidden">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={17}
              strokeWidth={1.6}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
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
              className="h-11 w-full rounded-xl border border-line-strong bg-surface pl-10 pr-9 text-[15px] text-ink placeholder:text-muted focus:border-brand focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-fill hover:text-ink"
              >
                <X size={15} strokeWidth={1.6} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            ref={filterButtonRef}
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-expanded={sheetOpen}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[14px] font-medium text-ink transition-colors hover:bg-fill"
          >
            <SlidersHorizontal size={16} strokeWidth={1.6} aria-hidden="true" />
            <span>Saring</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 font-mono text-[11px] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <nav
          aria-label="Kategori artikel"
          className="flex flex-wrap items-center gap-1.5"
        >
          {filterItems.map((c) => {
            const active = category === c.slug;
            return (
              <button
                key={c.slug || "semua"}
                type="button"
                onClick={() => {
                  setCategory(c.slug);
                  setPage(1);
                }}
                aria-pressed={active}
                className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-[13px] transition-colors ${
                  active
                    ? "border-brand bg-brand font-medium text-white"
                    : "border-line bg-surface text-ink hover:bg-fill"
                }`}
              >
                {c.slug && !active && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${categoryDotClass(c.slug)}`}
                    aria-hidden="true"
                  />
                )}
                <span>{c.name}</span>
                <span
                  className={`font-mono text-[12px] tabular-nums ${
                    active ? "text-white/80" : "text-muted"
                  }`}
                >
                  {c.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tata letak Split View Apple HIG di layar besar */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[272px_minmax(0,1fr)] lg:items-start lg:gap-10">
        {/* Sidebar navigasi kategori, filter, dan populer */}
        <aside className="hidden space-y-6 lg:sticky lg:top-24 lg:block">
          <div className="relative">
            <Search
              size={16}
              strokeWidth={1.6}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari artikel"
              aria-label="Cari artikel di sidebar"
              className="h-10 w-full rounded-xl border border-line-strong bg-surface pl-9 pr-9 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:bg-fill hover:text-ink"
              >
                <X size={14} strokeWidth={1.6} aria-hidden="true" />
              </button>
            )}
          </div>

          <div>
            <p className="px-2 text-[12px] font-medium text-muted">Kategori</p>
            <nav aria-label="Saring kategori" className="mt-2 flex flex-col gap-0.5">
              {filterItems.map((c) => {
                const active = category === c.slug;
                return (
                  <button
                    key={c.slug || "semua"}
                    type="button"
                    onClick={() => {
                      setCategory(c.slug);
                      setPage(1);
                    }}
                    aria-pressed={active}
                    className={`flex h-9 items-center justify-between rounded-xl border px-2.5 text-[14px] transition-[background-color,border-color,color,transform] duration-150 ${
                      active
                        ? "border-transparent bg-fill font-medium text-ink hover:translate-x-0.5 hover:border-line-strong hover:bg-chrome"
                        : "border-transparent text-muted hover:translate-x-0.5 hover:bg-chrome hover:text-ink"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          c.slug ? categoryDotClass(c.slug) : "bg-ink"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="font-mono text-[12px] tabular-nums text-muted">
                      {c.count}
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div>
            <p className="px-2 text-[12px] font-medium text-muted">Urutkan</p>
            <div className="mt-2 flex flex-col gap-0.5">
              {SORT_ITEMS.map(({ value, label, Ikon }) => {
                const active = sort === value;
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setSort(value);
                      setPage(1);
                    }}
                    aria-pressed={active}
                    className={`flex h-9 items-center gap-2.5 rounded-xl border px-2.5 text-[14px] transition-[background-color,border-color,color,transform] duration-150 ${
                      active
                        ? "border-transparent bg-fill font-medium text-ink hover:translate-x-0.5 hover:border-line-strong hover:bg-chrome"
                        : "border-transparent text-muted hover:translate-x-0.5 hover:bg-chrome hover:text-ink"
                    }`}
                  >
                    <Ikon size={16} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
                    <span className="flex-1 text-left">{label}</span>
                    {active && (
                      <Check size={15} strokeWidth={2} className="text-brand-ink" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="px-2 text-[12px] font-medium text-muted">Tahun Terbit</p>
            <div className="mt-2 flex flex-col gap-0.5">
              <button
                type="button"
                onClick={() => {
                  setWaktu("");
                  setPage(1);
                }}
                aria-pressed={waktu === ""}
                className={`flex h-9 items-center gap-2.5 rounded-xl border px-2.5 text-[14px] transition-[background-color,border-color,color,transform] duration-150 ${
                  waktu === ""
                    ? "border-transparent bg-fill font-medium text-ink hover:translate-x-0.5 hover:border-line-strong hover:bg-chrome"
                    : "border-transparent text-muted hover:translate-x-0.5 hover:bg-chrome hover:text-ink"
                }`}
              >
                <CalendarDays size={16} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
                <span className="flex-1 text-left">Semua waktu</span>
                {waktu === "" && (
                  <Check size={15} strokeWidth={2} className="text-brand-ink" aria-hidden="true" />
                )}
              </button>
              {tahunList.map((t) => {
                const active = waktu === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setWaktu(t);
                      setPage(1);
                    }}
                    aria-pressed={active}
                    className={`flex h-9 items-center gap-2.5 rounded-xl border px-2.5 text-[14px] transition-[background-color,border-color,color,transform] duration-150 ${
                      active
                        ? "border-transparent bg-fill font-medium text-ink hover:translate-x-0.5 hover:border-line-strong hover:bg-chrome"
                        : "border-transparent text-muted hover:translate-x-0.5 hover:bg-chrome hover:text-ink"
                    }`}
                  >
                    <Calendar size={16} strokeWidth={1.6} className="shrink-0" aria-hidden="true" />
                    <span className="flex-1 text-left font-mono tabular-nums">{t}</span>
                    {active && (
                      <Check size={15} strokeWidth={2} className="text-brand-ink" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13px] font-medium text-ink transition-colors hover:bg-fill"
            >
              <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Atur ulang saringan</span>
            </button>
          )}

          <div className="border-t border-line pt-5">
            <p className="px-2 text-[12px] font-medium text-muted">Paling Populer</p>
            <ol className="mt-2 space-y-1 px-1">
              {popular.map((article, idx) => (
                <li key={article.slug}>
                  <Link
                    href={`/artikel/${article.slug}`}
                    className="group flex min-h-[44px] items-start gap-2.5 rounded-xl px-2 py-2 transition-[background-color,transform] duration-150 hover:translate-x-0.5 hover:bg-chrome"
                  >
                    <span className="mt-0.5 w-4 shrink-0 font-mono text-[12px] tabular-nums text-muted">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[13px] font-medium leading-snug text-ink transition-colors group-hover:text-brand-ink">
                        {article.title}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] tabular-nums text-muted">
                        {article.readCount.toLocaleString("id-ID")} dibaca
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </aside>

        {/* Area konten utama */}
        <section id="katalog-hasil" className="min-w-0 scroll-mt-24">
          {visible.length === 0 ? (
            <div className="surface-card flex flex-col items-center justify-center rounded-[24px] px-6 py-16 text-center">
              <Search size={24} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
              <h2 className="mt-4 font-serif text-[24px] text-ink">
                Tidak ada artikel yang cocok
              </h2>
              <p className="mt-2 max-w-[38ch] text-[14px] leading-relaxed text-muted">
                Coba ubah kata kunci pencarian atau tampilkan kembali seluruh kategori arsip kampus.
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetAll}
                  data-fill
                  className="btn-fill mt-6 inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-medium text-white"
                >
                  <span className="btn-fill-bg" aria-hidden="true" />
                  <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>Reset saringan</span>
                </button>
              )}
            </div>
          ) : view === "list" ? (
            <div key="list" className="panel-rise surface-card overflow-hidden rounded-[24px]">
              {visible.map((article) => (
                <ArticleCard key={article.slug} article={article} variant="row" />
              ))}
            </div>
          ) : (
            <div key="grid" className="panel-rise grid grid-cols-1 gap-5 md:grid-cols-2">
              {visible.map((article, idx) => {
                const isLead = idx === 0 && current === 1 && !term;
                return (
                  <div
                    key={article.slug}
                    className={isLead ? "md:col-span-2" : ""}
                  >
                    <ArticleCard
                      article={article}
                      variant={isLead ? "featured" : "default"}
                    />
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-12">
            <Pagination
              page={current}
              totalPages={totalPages}
              onPage={goToPage}
              label="Halaman artikel"
            />
          </div>
        </section>
      </div>

      {/* Sheet filter seluler bergaya Apple HIG */}
      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="filter-sheet-title"
          className="modal-backdrop fixed inset-0 z-50 flex items-end justify-center bg-black/45 sm:items-center sm:p-4 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheetOpen(false);
          }}
        >
          <div className="modal-sheet w-full max-w-[440px] rounded-t-[24px] border border-line bg-surface p-6 shadow-2xl sm:rounded-[24px]">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-line-strong sm:hidden" />
            <div className="flex items-center justify-between">
              <h2 id="filter-sheet-title" className="text-[17px] font-semibold text-ink">
                Urutkan & Waktu
              </h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Tutup panel saringan"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-chrome text-ink hover:bg-fill"
              >
                <X size={17} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              <p className="text-[12px] font-medium text-muted">Urutkan</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {SORT_ITEMS.map(({ value, label, Ikon }) => {
                  const active = sort === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => {
                        setSort(value);
                        setPage(1);
                      }}
                      aria-pressed={active}
                      className={`flex min-h-[42px] items-center gap-2 rounded-xl border px-3 text-[13px] font-medium ${
                        active
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-chrome/60 text-ink"
                      }`}
                    >
                      <Ikon size={15} strokeWidth={1.6} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <p className="text-[12px] font-medium text-muted">Tahun Terbit</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setWaktu("");
                    setPage(1);
                  }}
                  aria-pressed={waktu === ""}
                  className={`min-h-[40px] rounded-xl border px-3.5 text-[13px] font-medium ${
                    waktu === ""
                      ? "border-brand bg-brand text-white"
                      : "border-line bg-chrome/60 text-ink"
                  }`}
                >
                  Semua waktu
                </button>
                {tahunList.map((t) => {
                  const active = waktu === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => {
                        setWaktu(t);
                        setPage(1);
                      }}
                      aria-pressed={active}
                      className={`min-h-[40px] rounded-xl border px-3.5 font-mono text-[13px] tabular-nums ${
                        active
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-chrome/60 text-ink"
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex gap-2.5">
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    resetAll();
                    setSheetOpen(false);
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-line bg-chrome text-[14px] font-medium text-ink"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                data-fill
                className="btn-fill inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-brand text-[14px] font-medium text-white"
              >
                <span className="btn-fill-bg" aria-hidden="true" />
                Terapkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
