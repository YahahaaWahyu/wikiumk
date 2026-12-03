"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import Reveal from "@/components/Reveal";
import { PER_PAGE, type ArticleSummary, type Category } from "@/lib/data";

type CardArticle = ArticleSummary & { readCount: number };

type SortKey = "terbaru" | "terlama" | "populer" | "judul";

const SORT_ITEMS: { value: SortKey; label: string }[] = [
  { value: "terbaru", label: "Terbaru" },
  { value: "terlama", label: "Terlama" },
  { value: "populer", label: "Paling dibaca" },
  { value: "judul", label: "Judul A-Z" },
];

export default function ArticleBrowser({
  articles,
  categories,
}: {
  articles: CardArticle[];
  categories: Category[];
}) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  // Breadcrumb artikel menaut ke /beranda?category=slug, jadi saringannya datang
  // sudah terpilih sejak render pertama tanpa perlu efek sinkronisasi.
  const [category, setCategory] = useState(() => searchParams.get("category") ?? "");
  const [waktu, setWaktu] = useState("");
  const [sort, setSort] = useState<SortKey>("terbaru");
  const [page, setPage] = useState(1);

  const term = query.trim().toLowerCase();

  // Satu aturan saringan untuk grid maupun hitungan chip supaya keduanya tidak
  // pernah berbeda. lewatiKategori dipakai saat menghitung chip, karena angka
  // pada suatu kategori harus mencerminkan hasil yang muncul setelah diklik.
  function cocok(a: CardArticle, lewatiKategori = false) {
    if (!lewatiKategori && category && a.category.slug !== category) return false;
    if (waktu && a.createdAt.slice(0, 4) !== waktu) return false;
    if (!term) return true;
    return (
      a.title.toLowerCase().includes(term) || a.summary.toLowerCase().includes(term)
    );
  }

  const filtered = articles.filter((a) => cocok(a));

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "terlama") return a.createdAt.localeCompare(b.createdAt);
    if (sort === "populer") return b.readCount - a.readCount;
    if (sort === "judul") return a.title.localeCompare(b.title, "id");
    return b.createdAt.localeCompare(a.createdAt);
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = sorted.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const popular = [...articles]
    .sort((a, b) => b.readCount - a.readCount)
    .slice(0, 5);

  // Tahun diambil dari data, bukan hardcode, jadi bertambah sendiri tiap tahun.
  const tahunList = [...new Set(articles.map((a) => a.createdAt.slice(0, 4)))]
    .sort()
    .reverse();

  const dasar = articles.filter((a) => cocok(a, true));
  const filterItems = [
    { slug: "", name: "Semua", count: dasar.length },
    ...categories.map((c) => ({
      slug: c.slug,
      name: c.name,
      count: dasar.filter((a) => a.category.slug === c.slug).length,
    })),
  ];

  const adaSaringan = Boolean(category || waktu);
  const firstQuery = useRef(true);

  // Saat pita sudah nempel (sticky) dan user mengetik atau mengubah saringan,
  // langsung bawa hasil ke atas supaya pesan hasil tidak terlihat tanpa scroll.
  useEffect(() => {
    if (firstQuery.current) {
      firstQuery.current = false;
      return;
    }
    const bar = document.getElementById("pita-search");
    // top-16 = 64px, hanya scroll kalau pita sedang menempel di bawah navbar
    if (bar && Math.abs(bar.getBoundingClientRect().top - 64) < 2) {
      document.getElementById("hasil")?.scrollIntoView({ behavior: "instant" });
    }
  }, [query, waktu, sort]);

  function goToPage(p: number) {
    setPage(p);
    document.getElementById("artikel")?.scrollIntoView();
  }

  // Chip ada tepat di bawah pita, jadi hasilnya langsung terlihat tanpa scroll.
  function goToCategory(slug: string) {
    setCategory(slug);
    setPage(1);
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
        {/* Di ponsel baris ini wrap jadi dua, search lalu dua dropdown berdampingan */}
        <div className="flex w-full flex-wrap items-center gap-2 lg:pr-[332px]">
          <div className="relative min-w-full sm:min-w-0 sm:flex-1">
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
          {/* Saringan waktu dan urutan, dibentuk pil dengan chevron seperti referensi.
              select native dipakai supaya keyboard dan pembaca layar tetap jalan. */}
          <div className="flex min-w-full flex-wrap items-center gap-2 sm:min-w-0 sm:flex-nowrap">
            <span className="flex shrink-0 items-center gap-1.5 text-[13px] text-muted">
              <SlidersHorizontal
                aria-hidden="true"
                className="h-[18px] w-[18px]"
                strokeWidth={1.5}
              />
              Filter
            </span>
            <div className="relative min-w-0 flex-1 sm:w-[150px] sm:flex-none">
              <select
                aria-label="Saring waktu"
                value={waktu}
                onChange={(e) => {
                  setWaktu(e.target.value);
                  setPage(1);
                }}
                className="h-10 w-full appearance-none rounded-full border border-line bg-paper pl-4 pr-9 text-[13px] text-ink"
              >
                <option value="">Semua waktu</option>
                {tahunList.map((t) => (
                  <option key={t} value={t}>
                    Tahun {t}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.5}
              />
            </div>
            <div className="relative min-w-0 flex-1 sm:w-[150px] sm:flex-none">
              <select
                aria-label="Urutkan artikel"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as SortKey);
                  setPage(1);
                }}
                className="h-10 w-full appearance-none rounded-full border border-line bg-paper pl-4 pr-9 text-[13px] text-ink"
              >
                {SORT_ITEMS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                strokeWidth={1.5}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Saringan kategori di luar pita supaya pita tetap setinggi satu baris */}
      <nav
        aria-label="Kategori"
        className="mt-4 flex flex-nowrap items-center gap-x-1 gap-y-2 overflow-x-auto border-b border-line pb-3 text-[13px] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {filterItems.map((c) => {
          const isActive = category === c.slug;
          return (
            <button
              key={c.slug || "semua"}
              type="button"
              onClick={() => goToCategory(c.slug)}
              aria-pressed={isActive}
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

      {/* scroll-mt, navbar 64 + pita. Di ponsel pita dua baris sekitar 112px */}
      <div
        id="hasil"
        className="relative z-10 mt-8 flex scroll-mt-44 flex-col gap-6 sm:scroll-mt-32 lg:flex-row lg:gap-8"
      >
        <div className="min-w-0 flex-1">
          {visible.length === 0 ? (
            <p className="text-[13px] text-muted">
              {term
                ? adaSaringan
                  ? "Tidak ada artikel yang cocok dengan pencarian di saringan ini."
                  : "Artikel tidak ditemukan"
                : adaSaringan
                  ? "Belum ada artikel pada saringan ini."
                  : "Belum ada artikel."}
            </p>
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

      <div className="relative z-10 mt-16 lg:pr-[332px]">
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
