"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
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
  const [sheetEntered, setSheetEntered] = useState(false);
  const [sheetDetent, setSheetDetent] = useState<"medium" | "large">("medium");
  const [dragY, setDragY] = useState(0);
  const [isDraggingSheet, setIsDraggingSheet] = useState(false);

  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const sheetBodyRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const wheelLockRef = useRef(0);
  const suppressBackdropClickRef = useRef(false);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    pointerId: number;
    captured: boolean;
  } | null>(null);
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

  function openSheet() {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setSheetDetent("medium");
    setDragY(0);
    setIsDraggingSheet(false);
    setSheetEntered(false);
    setSheetOpen(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setSheetEntered(true));
    });
  }

  const closeSheet = useCallback(() => {
    if (closeTimerRef.current) return;
    setIsDraggingSheet(false);
    setSheetEntered(false);
    setDragY(0);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setSheetOpen(false);
    }, 300);
  }, []);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeSheet();
        filterButtonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [sheetOpen, closeSheet]);

  function onGrabberDown(e: React.PointerEvent<HTMLDivElement>) {
    suppressBackdropClickRef.current = false;
    if ((e.target as Element | null)?.closest('button[aria-label="Tutup panel saringan"]')) return;
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startTime: performance.now(),
      pointerId: e.pointerId,
      captured: false,
    };
  }

  function onGrabberMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.captured) {
      if (Math.abs(dy) < 8 || Math.abs(dy) <= Math.abs(dx)) return;
      const body = sheetBodyRef.current;
      if (sheetDetent === "large" && body && body.scrollTop > 0 && dy > 0) return;
      d.captured = true;
      suppressBackdropClickRef.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      setIsDraggingSheet(true);
    }
    if (sheetDetent === "large" && dy < 0) {
      setDragY(0);
      return;
    }
    setDragY(dy < 0 ? Math.max(-280, dy) : dy);
  }

  function onGrabberEnd(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    dragRef.current = null;
    if (!d.captured) return;
    setIsDraggingSheet(false);

    const dy = e.clientY - d.startY;
    const dt = Math.max(16, performance.now() - d.startTime);
    const vy = dy / dt;

    if (sheetDetent === "medium") {
      if (dy < -56 || vy < -0.4) {
        setSheetDetent("large");
        setDragY(0);
        return;
      }
      if (dy > 80 || vy > 0.45) {
        closeSheet();
        return;
      }
    } else {
      if (dy > 200 || (dy > 120 && vy > 1.2)) {
        closeSheet();
        return;
      }
      if (dy > 56 || vy > 0.35) {
        setSheetDetent("medium");
        setDragY(0);
        return;
      }
    }
    setDragY(0);
  }

  function onSheetWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (Math.abs(e.deltaY) < 24 || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const now = performance.now();
    if (now < wheelLockRef.current) return;

    const body = sheetBodyRef.current;
    const inBody = body && body.contains(e.target as Node);
    if (sheetDetent === "large" && inBody && body) {
      const canScroll = body.scrollHeight > body.clientHeight + 2;
      if (canScroll && ((e.deltaY > 0 && body.scrollTop + body.clientHeight < body.scrollHeight - 2) || (e.deltaY < 0 && body.scrollTop > 0))) {
        return;
      }
    }

    if (e.deltaY > 24 && sheetDetent === "medium") {
      wheelLockRef.current = now + 320;
      setSheetDetent("large");
    } else if (e.deltaY < -24) {
      wheelLockRef.current = now + 320;
      if (sheetDetent === "large") {
        setSheetDetent("medium");
      } else {
        closeSheet();
      }
    }
  }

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
          <h1 className="mt-2 font-serif text-[34px] leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px]">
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
              className={`inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-[background-color,border-color,color,box-shadow] duration-150 ${
                view === "grid"
                  ? "border-line bg-surface text-ink shadow-xs hover:border-line-strong hover:shadow-sm"
                  : "border-transparent text-muted hover:bg-surface/80 hover:text-ink hover:shadow-xs"
              }`}
            >
              <LayoutGrid size={15} strokeWidth={1.6} aria-hidden="true" />
              <span>Kartu</span>
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-pressed={view === "list"}
              className={`inline-flex h-8 items-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-[background-color,border-color,color,box-shadow] duration-150 ${
                view === "list"
                  ? "border-line bg-surface text-ink shadow-xs hover:border-line-strong hover:shadow-sm"
                  : "border-transparent text-muted hover:bg-surface/80 hover:text-ink hover:shadow-xs"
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
              aria-label="Cari artikel"
              className="h-11 w-full rounded-xl border border-line-strong bg-surface pl-10 pr-10 text-[15px] text-ink placeholder:text-muted focus:border-brand focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Hapus pencarian"
                className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
              >
                <X size={15} strokeWidth={1.6} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            ref={filterButtonRef}
            type="button"
            onClick={openSheet}
            aria-expanded={sheetOpen}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[14px] font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-fill active:scale-[0.97]"
          >
            <SlidersHorizontal size={16} strokeWidth={1.6} aria-hidden="true" />
            <span>Saring</span>
            {activeFilterCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-brand px-1 font-mono text-[11px] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <nav
          aria-label="Kategori artikel"
          className="flex flex-wrap items-center gap-2"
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
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-4 text-[13px] transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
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
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
              >
                <X size={14} strokeWidth={1.6} aria-hidden="true" />
              </button>
            )}
          </div>

          <div>
            <p className="px-3 text-[12px] font-medium text-muted">Kategori</p>
            <nav aria-label="Saring kategori" className="mt-2 flex flex-col gap-1">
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
                    className={`flex h-9 items-center justify-between rounded-xl border px-3 text-[14px] transition-[background-color,border-color,color,box-shadow] duration-150 ${
                      active
                        ? "border-line bg-fill font-medium text-ink hover:border-line-strong hover:shadow-xs"
                        : "border-transparent text-muted hover:bg-chrome hover:text-ink hover:shadow-xs"
                    }`}
                  >
                    <span className="flex items-center gap-3 truncate">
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
            <p className="px-3 text-[12px] font-medium text-muted">Urutkan</p>
            <div className="mt-2 flex flex-col gap-1">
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
                    className={`flex h-9 items-center gap-3 rounded-xl border px-3 text-[14px] transition-[background-color,border-color,color,box-shadow] duration-150 ${
                      active
                        ? "border-line bg-fill font-medium text-ink hover:border-line-strong hover:shadow-xs"
                        : "border-transparent text-muted hover:bg-chrome hover:text-ink hover:shadow-xs"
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
            <p className="px-3 text-[12px] font-medium text-muted">Tahun Terbit</p>
            <div className="mt-2 flex flex-col gap-1">
              <button
                type="button"
                onClick={() => {
                  setWaktu("");
                  setPage(1);
                }}
                aria-pressed={waktu === ""}
                className={`flex h-9 items-center gap-3 rounded-xl border px-3 text-[14px] transition-colors duration-150 ${
                  waktu === ""
                    ? "border-line bg-fill font-medium text-ink"
                    : "border-transparent text-muted hover:bg-chrome hover:text-ink"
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
                    className={`flex h-9 items-center gap-3 rounded-xl border px-3 text-[14px] transition-[background-color,border-color,color,box-shadow] duration-150 ${
                      active
                        ? "border-line bg-fill font-medium text-ink hover:border-line-strong hover:shadow-xs"
                        : "border-transparent text-muted hover:bg-chrome hover:text-ink hover:shadow-xs"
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
              className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface px-3 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
            >
              <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Atur ulang saringan</span>
            </button>
          )}

          <div className="border-t border-line pt-5">
            <p className="px-3 text-[12px] font-medium text-muted">Paling Populer</p>
            <ol className="mt-2 space-y-1 px-1">
              {popular.map((article, idx) => (
                <li key={article.slug}>
                  <Link
                    href={`/artikel/${article.slug}`}
                    className="group flex min-h-[44px] items-start gap-3 rounded-xl px-2 py-2 transition-colors duration-150 hover:bg-chrome"
                  >
                    <span className="mt-0.5 w-4 shrink-0 font-mono text-[12px] tabular-nums text-muted">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <span className="block text-[13px] font-medium leading-snug text-ink transition-colors duration-150 group-hover:text-brand-ink">
                        {article.title}
                      </span>
                      <span className="mt-1 block font-mono text-[11px] tabular-nums text-muted">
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
            <div className="surface-card flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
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
            <div key="list" className="panel-rise surface-card overflow-hidden rounded-2xl">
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

      {/* Sheet filter seluler bergaya Apple HIG dengan detent medium/full-screen berbasis transform GPU murni */}
      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="filter-sheet-title"
          onPointerDown={onGrabberDown}
          onPointerMove={onGrabberMove}
          onPointerUp={onGrabberEnd}
          onPointerCancel={onGrabberEnd}
          onWheel={onSheetWheel}
          className="fixed inset-0 z-50 flex overscroll-none items-end justify-center sm:items-center sm:p-4 lg:hidden"
          style={{
            backgroundColor: sheetEntered
              ? `rgba(0, 0, 0, ${dragY > 0 ? Math.max(0.1, 0.45 - dragY / 560) : 0.45})`
              : "rgba(0, 0, 0, 0)",
            transition: isDraggingSheet ? "none" : "background-color 0.28s cubic-bezier(0.32, 0.72, 0, 1)",
            pointerEvents: sheetEntered ? "auto" : "none",
          }}
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 touch-none"
            onClick={() => {
              if (suppressBackdropClickRef.current) {
                suppressBackdropClickRef.current = false;
                return;
              }
              closeSheet();
            }}
          />
          <div
            className={`relative flex h-[100dvh] w-full max-w-[440px] touch-none flex-col border border-line bg-surface shadow-2xl will-change-transform sm:h-auto sm:max-h-[90vh] sm:rounded-2xl ${
              sheetDetent === "large"
                ? "rounded-none pt-[max(12px,env(safe-area-inset-top))]"
                : "rounded-t-2xl"
            }`}
            style={{
              transform: !sheetEntered
                ? "translate3d(0, 100%, 0)"
                : sheetDetent === "large"
                  ? `translate3d(0, ${Math.max(0, dragY)}px, 0)`
                  : `translate3d(0, max(0px, calc(38dvh + ${dragY}px)), 0)`,
              transition: isDraggingSheet
                ? "none"
                : "transform 0.28s cubic-bezier(0.32, 0.72, 0, 1), border-radius 0.2s ease",
            }}
          >
            <div className="touch-none select-none px-6 pt-3 pb-2">
              <button
                type="button"
                onClick={() => setSheetDetent((d) => (d === "medium" ? "large" : "medium"))}
                aria-label={
                  sheetDetent === "large"
                    ? "Perkecil panel saringan ke ukuran sedang"
                    : "Perluas panel saringan ke layar penuh"
                }
                className="mx-auto mb-3 flex h-6 w-20 items-center justify-center sm:hidden"
              >
                <span
                  className={`h-1 rounded-full transition-[width,background-color] duration-200 ${
                    isDraggingSheet ? "w-12 bg-ink/45" : "w-10 bg-line-strong"
                  }`}
                />
              </button>

              <div className="flex items-center justify-between">
                <h2 id="filter-sheet-title" className="text-[17px] font-semibold text-ink">
                  Urutkan & Waktu
                </h2>
                <button
                  type="button"
                  onClick={closeSheet}
                  aria-label="Tutup panel saringan"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-chrome text-ink transition-[background-color,transform] duration-150 hover:bg-fill active:scale-[0.96]"
                >
                  <X size={18} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
              ref={sheetBodyRef}
              className={`flex-1 overflow-y-auto overscroll-contain px-6 py-3 ${
                sheetDetent === "large"
                  ? "pb-[calc(92px+env(safe-area-inset-bottom))]"
                  : "pb-[calc(92px+38dvh+env(safe-area-inset-bottom))] sm:pb-4"
              }`}
            >
              <div>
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
                        className={`flex min-h-[44px] items-center gap-2 rounded-xl border px-3 text-[13px] font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
                          active
                            ? "border-brand bg-brand text-white"
                            : "border-line bg-chrome/60 text-ink hover:border-line-strong hover:bg-fill"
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
                    className={`min-h-[44px] rounded-xl border px-4 text-[13px] font-medium transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
                      waktu === ""
                        ? "border-brand bg-brand text-white"
                        : "border-line bg-chrome/60 text-ink hover:border-line-strong hover:bg-fill"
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
                        className={`min-h-[44px] rounded-xl border px-4 font-mono text-[13px] tabular-nums transition-[background-color,border-color,transform] duration-150 active:scale-[0.97] ${
                          active
                            ? "border-brand bg-brand text-white"
                            : "border-line bg-chrome/60 text-ink hover:border-line-strong hover:bg-fill"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="hidden gap-3 border-t border-line px-6 py-4 sm:flex">
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => {
                    resetAll();
                    closeSheet();
                  }}
                  className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-line bg-chrome text-[14px] font-medium text-ink transition-transform duration-150 active:scale-[0.97]"
                >
                  Reset
                </button>
              )}
              <button
                type="button"
                onClick={closeSheet}
                data-fill
                className="btn-fill inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-brand text-[14px] font-medium text-white"
              >
                <span className="btn-fill-bg" aria-hidden="true" />
                Terapkan
              </button>
            </div>
          </div>

          <div
            className="fixed inset-x-0 bottom-0 mx-auto flex w-full max-w-[440px] gap-3 border-t border-line bg-surface px-6 pt-4 pb-[calc(20px+env(safe-area-inset-bottom))] will-change-transform sm:hidden"
            style={{
              transform: !sheetEntered
                ? "translate3d(0, 100%, 0)"
                : dragY > 0 && (sheetDetent === "medium" || dragY > 120)
                  ? `translate3d(0, ${sheetDetent === "medium" ? dragY : dragY - 120}px, 0)`
                  : "translate3d(0, 0, 0)",
              transition: isDraggingSheet ? "none" : "transform 0.28s cubic-bezier(0.32, 0.72, 0, 1)",
            }}
          >
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  resetAll();
                  closeSheet();
                }}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-line bg-chrome text-[14px] font-medium text-ink transition-transform duration-150 active:scale-[0.97]"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={closeSheet}
              data-fill
              className="btn-fill inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-brand text-[14px] font-medium text-white"
            >
              <span className="btn-fill-bg" aria-hidden="true" />
              Terapkan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
