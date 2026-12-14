"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowBigUp,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Image as ImageIcon,
  MessageSquare,
  Search,
  X,
} from "lucide-react";
import { site } from "@/data/site";
import {
  categoryDotClass,
  categoryTextClass,
  formatDate,
  type ArticleDetail,
  type Category,
} from "@/lib/data";
import {
  forumCategoryTextClass,
  type ForumCommunity,
  type ForumPost,
} from "@/lib/forum-data";

export default function HomeCanvas({
  articles,
  categories,
  forumPosts = [],
  forumCommunities = [],
}: {
  articles: ArticleDetail[];
  categories: Category[];
  forumPosts?: ForumPost[];
  forumCommunities?: ForumCommunity[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"cari" | "forum">("cari");
  const [query, setQuery] = useState("");
  const [canvasOverride, setCanvasOverride] = useState<"auto" | 0 | 1>("auto");
  const [hoveredSlug, setHoveredSlug] = useState<string>(articles[0]?.slug ?? "");

  const trimmed = query.trim().toLowerCase();
  const quickMatches = trimmed
    ? articles
        .filter(
          (a) =>
            a.title.toLowerCase().includes(trimmed) ||
            a.summary.toLowerCase().includes(trimmed) ||
            a.category.name.toLowerCase().includes(trimmed),
        )
        .slice(0, 4)
    : articles.slice(0, 3);

  const popularArticles = [...articles]
    .sort((a, b) => b.readCount - a.readCount)
    .slice(0, 3);

  const featuredArticle = popularArticles[0] ?? articles[0];
  const secondaryHighlights = [...articles]
    .filter((a) => a.slug !== featuredArticle?.slug && a.slug !== articles[0]?.slug)
    .sort((a, b) => b.readCount - a.readCount)
    .slice(0, 3);
  const indexArticles = articles.slice(0, 6);
  const previewArticle =
    indexArticles.find((a) => a.slug === hoveredSlug) ?? indexArticles[0];

  const featuredExcerpt = (() => {
    if (!featuredArticle) return "";
    const clean = featuredArticle.content
      .replace(/[#>*_`~\[\]()!-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const sentences = clean.split(/(?<=[.!?])\s+/).filter(Boolean);
    const summaryLead = featuredArticle.summary
      .trim()
      .replace(/[.!?]+$/, "")
      .toLowerCase();
    const first = sentences[0]?.toLowerCase() ?? "";
    const stripped =
      summaryLead && first.startsWith(summaryLead.slice(0, Math.min(summaryLead.length, 24)))
        ? sentences.slice(1).join(" ")
        : clean;
    return stripped.slice(0, 200);
  })();
  const featuredMinutes = featuredArticle
    ? Math.max(1, Math.ceil(featuredArticle.content.trim().split(/\s+/).filter(Boolean).length / 200))
    : 1;

  const totalReads = articles.reduce((sum, a) => sum + a.readCount, 0);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const target = query.trim()
      ? `/beranda?q=${encodeURIComponent(query.trim())}`
      : "/beranda";
    router.push(target);
  }

  function cycleCanvas() {
    setCanvasOverride((prev) => (prev === "auto" ? 1 : prev === 1 ? 0 : "auto"));
  }

  const morning = site.canvases[0];
  const twilight = site.canvases[1];
  const activeLabel =
    canvasOverride === 0
      ? morning.label
      : canvasOverride === 1
        ? twilight.label
        : "Otomatis ikut tema";

  return (
    <>
      <section className="relative flex min-h-svh w-full flex-col justify-end overflow-hidden pt-20 pb-8 sm:pt-24 sm:pb-12">
        {/* Kanvas ilustrasi penuh bergaya WeTransfer yang bernapas pelan */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div data-idle-canvas className="relative h-full w-full will-change-transform">
            <Image
              src={morning.src}
              alt={morning.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="100vw"
              className={`object-cover object-[72%_center] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:object-right ${
                canvasOverride === "auto"
                  ? "opacity-100 dark:opacity-0"
                  : canvasOverride === 0
                    ? "opacity-100"
                    : "opacity-0"
              }`}
            />
            <Image
              src={twilight.src}
              alt={twilight.alt}
              fill
              loading="lazy"
              fetchPriority="low"
              sizes="100vw"
              className={`object-cover object-[72%_center] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] lg:object-right ${
                canvasOverride === "auto"
                  ? "opacity-0 dark:opacity-100"
                  : canvasOverride === 1
                    ? "opacity-100"
                    : "opacity-0"
              }`}
            />
          </div>

          {/* Lapisan peredam kontras di sisi kiri dan atas agar kartu serta teks selalu jelas */}
          <div className="absolute inset-0 bg-gradient-to-b from-paper/95 via-paper/82 to-paper/55 lg:bg-gradient-to-r lg:from-paper/92 lg:via-paper/60 lg:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-paper via-transparent to-paper/35" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
            <div className="flex flex-col gap-5 lg:col-span-6 xl:col-span-5">
              <div data-intro>
                <h1
                  data-split="lines"
                  data-intro
                  className="font-serif text-[36px] leading-[1.04] tracking-[-0.028em] text-ink sm:text-[46px] lg:text-[52px]"
                >
                  {site.hero.title}
                </h1>

                <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.55] text-muted sm:text-[16px]">
                  {site.hero.subtitle}
                </p>
              </div>

              {/* Kartu jendela akses cepat mengambang di atas kanvas */}
              <div
                data-reveal="up"
                data-intro
                className="glass-panel rounded-3xl p-3"
              >
                <div
                  role="tablist"
                  aria-label="Mode jendela utama"
                  className="grid grid-cols-2 gap-1 rounded-xl bg-chrome/85 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "cari"}
                    onClick={() => setTab("cari")}
                    className={`flex min-h-[36px] items-center justify-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-[background-color,border-color,color,box-shadow] duration-150 ${
                      tab === "cari"
                        ? "border-line bg-surface text-ink shadow-xs hover:border-line-strong hover:shadow-sm"
                        : "border-transparent text-muted hover:bg-surface/80 hover:text-ink hover:shadow-xs"
                    }`}
                  >
                    <Search size={15} strokeWidth={1.6} aria-hidden="true" />
                    <span>Cari Cepat</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={tab === "forum"}
                    onClick={() => setTab("forum")}
                    className={`flex min-h-[36px] items-center justify-center gap-2 rounded-lg border px-3 text-[13px] font-medium transition-[background-color,border-color,color,box-shadow] duration-150 ${
                      tab === "forum"
                        ? "border-line bg-surface text-ink shadow-xs hover:border-line-strong hover:shadow-sm"
                        : "border-transparent text-muted hover:bg-surface/80 hover:text-ink hover:shadow-xs"
                    }`}
                  >
                    <MessageSquare size={15} strokeWidth={1.6} aria-hidden="true" />
                    <span>Forum f/</span>
                  </button>
                </div>

                {tab === "cari" ? (
                  <div key="cari" className="panel-rise mt-3">
                    <form onSubmit={handleSearchSubmit} className="relative">
                      <Search
                        size={17}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                      />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari beasiswa, jadwal UAS, KKN"
                        aria-label="Cari artikel PojokUMK"
                        className="h-11 w-full rounded-xl border border-line-strong bg-surface/95 pl-10 pr-10 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none"
                      />
                      {query && (
                        <button
                          type="button"
                          onClick={() => setQuery("")}
                          aria-label="Hapus kata kunci"
                          className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
                        >
                          <X size={15} strokeWidth={1.6} aria-hidden="true" />
                        </button>
                      )}
                    </form>

                    {/* Jalur akses kategori satu ketukan */}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {categories.map((cat) => (
                        <Link
                          key={cat.slug}
                          href={`/beranda?category=${cat.slug}`}
                          className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-line bg-surface/80 px-3 text-[12px] font-medium text-ink transition-[background-color,border-color,box-shadow] duration-150 hover:border-line-strong hover:bg-fill hover:shadow-xs"
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${categoryDotClass(cat.slug)}`}
                            aria-hidden="true"
                          />
                          <span>{cat.name}</span>
                          <span className="font-mono text-[11px] tabular-nums text-muted">
                            {cat.articleCount}
                          </span>
                        </Link>
                      ))}
                    </div>

                    {/* Daftar hasil langsung di dalam kartu */}
                    <div className="mt-3 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface/85">
                      {quickMatches.length === 0 ? (
                        <p className="px-4 py-4 text-[13px] text-muted">
                          Belum ada artikel yang cocok dengan kata kunci ini.
                        </p>
                      ) : (
                        quickMatches.map((article) => (
                          <Link
                            key={article.slug}
                            href={`/artikel/${article.slug}`}
                            className="group flex min-h-[48px] items-center justify-between gap-3 px-4 py-3 transition-colors duration-150 hover:bg-fill/80"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14px] font-medium text-ink group-hover:text-brand-ink">
                                {article.title}
                              </p>
                              <p className="mt-1 flex items-center gap-2 text-[12px] text-muted">
                                <span>{article.category.name}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {formatDate(article.createdAt)}
                                </span>
                              </p>
                            </div>
                            <ArrowUpRight
                              size={16}
                              strokeWidth={1.6}
                              aria-hidden="true"
                              className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                            />
                          </Link>
                        ))
                      )}
                    </div>

                    <div className="mt-3 flex items-center gap-3">
                      <Link
                        href={
                          query.trim()
                            ? `/beranda?q=${encodeURIComponent(query.trim())}`
                            : "/beranda"
                        }
                        data-fill
                        className="btn-fill inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white"
                      >
                        <span className="btn-fill-bg" aria-hidden="true" />
                        <span>{query.trim() ? "Lihat semua hasil" : site.hero.primaryCta}</span>
                        <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div key="forum" className="panel-rise mt-3">
                    <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface/85">
                      {forumPosts.length === 0 ? (
                        <p className="px-4 py-4 text-[13px] text-muted">
                          Belum ada diskusi forum terbaru.
                        </p>
                      ) : (
                        forumPosts.slice(0, 3).map((post) => (
                          <Link
                            key={post.id}
                            href={`/forum/${post.id}`}
                            className="group flex min-h-[48px] items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-fill/80"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14px] font-medium text-ink group-hover:text-brand-ink">
                                {post.title}
                              </p>
                              <p className="mt-1 flex items-center gap-2 font-mono text-[12px] tabular-nums text-muted">
                                <span>f/{post.communitySlug}</span>
                                <span>{post.score} suara</span>
                                <span>{post.commentCount} komentar</span>
                              </p>
                            </div>
                            <ArrowUpRight
                              size={16}
                              strokeWidth={1.6}
                              aria-hidden="true"
                              className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                            />
                          </Link>
                        ))
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <Link
                        href="/forum"
                        data-fill
                        className="btn-fill inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white"
                      >
                        <span className="btn-fill-bg" aria-hidden="true" />
                        <span>Buka forum</span>
                        <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
                      </Link>
                      <Link
                        href="/f"
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface/90 px-4 text-[14px] font-medium text-ink transition-[background-color,border-color,box-shadow] duration-150 hover:border-line-strong hover:bg-fill hover:shadow-xs"
                      >
                        Komunitas f/
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Penanda kanvas ala WeTransfer di sudut kanan bawah */}
            <div className="flex flex-wrap items-center justify-between gap-3 lg:col-span-6 lg:justify-end xl:col-span-7">
              <button
                type="button"
                onClick={cycleCanvas}
                className="group glass-chrome inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-[12px] text-ink transition-[background-color,border-color,box-shadow] duration-150 hover:border-line-strong hover:bg-surface hover:shadow-sm"
              >
                <ImageIcon
                  size={14}
                  strokeWidth={1.6}
                  className="text-brand-ink transition-transform duration-150 group-hover:-rotate-6"
                  aria-hidden="true"
                />
                <span className="font-medium">{activeLabel}</span>
                <span className="text-muted">· Ganti suasana</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bagian 2 Bento editorial arsip kampus */}
      <section className="mx-auto w-full max-w-[1380px] px-4 py-16 sm:px-6 sm:py-24 lg:px-10">
        <div className="flex flex-col gap-4 border-b border-line pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-medium text-brand-ink">Sorotan Kampus</p>
            <h2
              data-split="lines"
              className="mt-2 font-serif text-[30px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[40px]"
            >
              Panduan paling banyak dibaca semester ini
            </h2>
          </div>
          <Link
            href="/beranda"
            className="group inline-flex min-h-[40px] w-fit items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[14px] font-medium text-ink transition-[background-color,border-color,box-shadow] duration-150 hover:border-line-strong hover:bg-fill hover:shadow-xs"
          >
            <span>Lihat semua arsip</span>
            <ArrowRight
              size={15}
              strokeWidth={1.6}
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {featuredArticle && (
            <Link
              href={`/artikel/${featuredArticle.slug}`}
              data-reveal="up"
              className="surface-card group flex flex-col justify-between rounded-2xl p-6 transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-sm lg:col-span-7"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-md border border-line bg-chrome px-3 py-1 text-[12px] font-medium text-ink">
                    <span
                      className={`h-2 w-2 rounded-full ${categoryDotClass(featuredArticle.category.slug)}`}
                      aria-hidden="true"
                    />
                    {featuredArticle.category.name}
                  </span>
                  <span className="font-mono text-[12px] tabular-nums text-muted">
                    {featuredArticle.readCount.toLocaleString("id-ID")} dibaca · {featuredMinutes} mnt
                  </span>
                </div>

                <h3 className="mt-6 font-serif text-[28px] leading-[1.15] tracking-[-0.02em] text-ink transition-colors duration-150 group-hover:text-brand-ink sm:text-[36px]">
                  {featuredArticle.title}
                </h3>

                <p className="mt-4 max-w-[54ch] text-[16px] leading-[1.6] text-ink/85">
                  {featuredArticle.summary}
                </p>

                {featuredExcerpt && (
                  <p className="mt-3 line-clamp-3 max-w-[56ch] text-[14px] leading-[1.65] text-muted">
                    {featuredExcerpt}
                  </p>
                )}
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-line pt-4 text-[13px]">
                <span className="text-muted">
                  {featuredArticle.author.name} ·{" "}
                  <span className="font-mono tabular-nums">
                    {formatDate(featuredArticle.createdAt)}
                  </span>
                </span>
                <span className="inline-flex items-center gap-2 font-medium text-brand-ink">
                  <span>Baca panduan</span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </div>
            </Link>
          )}

          <div className="flex flex-col gap-5 lg:col-span-5">
            {/* Ringkasan angka nyata dari database */}
            <div
              data-reveal="up"
              data-delay="0.06"
              className="surface-card grid grid-cols-3 divide-x divide-line rounded-2xl p-6"
            >
              <div className="pr-3">
                <p className="font-mono text-[26px] font-medium leading-none tabular-nums text-ink sm:text-[32px]">
                  {articles.length}
                </p>
                <p className="mt-2 text-[12px] text-muted">Artikel terbit</p>
              </div>
              <div className="px-3">
                <p className="font-mono text-[26px] font-medium leading-none tabular-nums text-ink sm:text-[32px]">
                  {categories.length}
                </p>
                <p className="mt-2 text-[12px] text-muted">Kategori aktif</p>
              </div>
              <div className="pl-3">
                <p className="font-mono text-[26px] font-medium leading-none tabular-nums text-ink sm:text-[32px]">
                  {totalReads.toLocaleString("id-ID")}
                </p>
                <p className="mt-2 text-[12px] text-muted">Total dibaca</p>
              </div>
            </div>

            {/* Pintu kategori terstruktur */}
            <div
              data-reveal="up"
              data-delay="0.12"
              className="surface-card flex flex-1 flex-col justify-between rounded-2xl p-6"
            >
              <p className="text-[13px] font-medium text-muted">Ruang lingkup arsip</p>
              <div className="mt-4 divide-y divide-line">
                {site.scopes.map((scope) => {
                  const cat = categories.find((c) => c.slug === scope.slug);
                  return (
                    <Link
                      key={scope.slug}
                      href={`/beranda?category=${scope.slug}`}
                      data-touch-item="row"
                      className="group flex items-center justify-between gap-4 rounded-lg px-2 py-3 first:pt-1 last:pb-1"
                    >
                      <div className="min-w-0">
                        <p className="flex items-center gap-2 text-[15px] font-medium text-ink transition-colors duration-150 group-hover:text-brand-ink">
                          <span
                            className={`h-2 w-2 rounded-full ${categoryDotClass(scope.slug)}`}
                            aria-hidden="true"
                          />
                          <span>{scope.title}</span>
                        </p>
                        <p className="mt-1 line-clamp-1 text-[13px] text-muted">
                          {scope.summary}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[13px] tabular-nums text-muted">
                        {cat?.articleCount ?? 0}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {secondaryHighlights.map((article, idx) => (
            <Link
              key={article.slug}
              href={`/artikel/${article.slug}`}
              data-touch-item="card"
              data-reveal="up"
              data-delay={String(0.05 * (idx + 1))}
              className="surface-card group flex flex-col justify-between rounded-2xl p-6 transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-sm lg:col-span-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[12px] font-medium text-muted">
                    <span
                      className={`h-2 w-2 rounded-full ${categoryDotClass(article.category.slug)}`}
                      aria-hidden="true"
                    />
                    {article.category.name}
                  </span>
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                  />
                </div>
                <h3 className="mt-3 text-[18px] font-medium leading-[1.35] text-ink transition-colors duration-150 group-hover:text-brand-ink">
                  {article.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-[14px] leading-relaxed text-muted">
                  {article.summary}
                </p>
              </div>
              <p className="mt-5 flex items-center justify-between border-t border-line pt-3 font-mono text-[12px] tabular-nums text-muted">
                <span>{formatDate(article.createdAt)}</span>
                <span>{article.readCount.toLocaleString("id-ID")} dibaca</span>
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Bagian 3 Indeks daftar dengan pratinjau samping pada layar besar */}
      {forumPosts.length > 0 && (
        <section className="border-t border-line py-16 sm:py-20">
          <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[13px] font-medium text-brand-ink">Forum Mahasiswa</p>
                <h2
                  data-split="lines"
                  className="mt-2 font-serif text-[28px] leading-[1.12] tracking-[-0.02em] text-ink sm:text-[36px]"
                >
                  Diskusi hangat di komunitas f/
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/f"
                  className="inline-flex min-h-[44px] items-center rounded-xl border border-line bg-surface px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-fill"
                >
                  Lihat komunitas f/
                </Link>
                <Link
                  href="/forum"
                  className="group inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover"
                >
                  <span>Buka forum</span>
                  <ArrowRight
                    size={15}
                    strokeWidth={1.6}
                    aria-hidden="true"
                    className="transition-transform duration-150 group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>

            {forumCommunities.length > 0 && (
              <div data-reveal="up" className="mt-6 flex flex-wrap gap-2">
                {forumCommunities.slice(0, 4).map((c) => (
                  <Link
                    key={c.slug}
                    href={`/f/${c.slug}`}
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface px-3.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-fill"
                  >
                    <span>f/{c.slug}</span>
                    <span className="font-mono text-[11px] tabular-nums text-muted">
                      {c.memberCount}
                    </span>
                  </Link>
                ))}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {forumPosts.slice(0, 3).map((post, i) => (
                <Link
                  key={post.id}
                  href={`/forum/${post.id}`}
                  data-reveal="up"
                  data-delay={String(i * 0.06)}
                  className="surface-card group flex flex-col justify-between rounded-2xl p-6 transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-sm"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[12px]">
                      <span className="font-medium text-ink">f/{post.communitySlug}</span>
                      <span className="text-muted">Anonim</span>
                      {post.categoryName && (
                        <span className={`font-medium ${forumCategoryTextClass(post.categorySlug)}`}>
                          {post.categoryName}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-[17px] font-medium leading-[1.35] text-ink transition-colors duration-150 group-hover:text-brand-ink">
                      {post.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-[14px] leading-[1.6] text-muted">
                      {post.content}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-4 border-t border-line pt-4 font-mono text-[12px] tabular-nums text-muted">
                    <span className="inline-flex items-center gap-1">
                      <ArrowBigUp size={15} strokeWidth={1.6} aria-hidden="true" />
                      {post.score}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MessageSquare size={14} strokeWidth={1.6} aria-hidden="true" />
                      {post.commentCount}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Indeks artikel terbaru dengan panel pratinjau desktop */}
      <section className="border-t border-line bg-surface/50 py-16 sm:py-20">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-brand-ink">Indeks Terbaru</p>
              <h2 className="mt-2 font-serif text-[28px] leading-[1.12] tracking-[-0.02em] text-ink sm:text-[36px]">
                Rilis pengumuman dan catatan terbaru
              </h2>
            </div>
            <Link
              href="/beranda"
              className="group inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[13px] font-medium text-ink transition-[background-color,border-color,box-shadow,transform] duration-150 hover:border-line-strong hover:bg-fill hover:shadow-xs active:scale-[0.97]"
            >
              <span>Buka direktori penuh</span>
              <ArrowRight
                size={15}
                strokeWidth={1.6}
                aria-hidden="true"
                className="transition-transform duration-150 group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="divide-y divide-line border-y border-line lg:col-span-8">
              {indexArticles.map((article) => {
                const active = previewArticle?.slug === article.slug;
                return (
                  <Link
                    key={article.slug}
                    href={`/artikel/${article.slug}`}
                    data-touch-item="row"
                    onMouseEnter={() => setHoveredSlug(article.slug)}
                    onFocus={() => setHoveredSlug(article.slug)}
                    className={`group flex min-h-[64px] flex-col justify-between gap-2 px-3 py-4 transition-colors duration-150 sm:flex-row sm:items-center sm:gap-6 ${
                      active ? "bg-chrome/70" : "hover:bg-chrome/45"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="truncate text-[16px] font-medium text-ink transition-colors duration-150 group-hover:text-brand-ink">
                        {article.title}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-4 font-mono text-[12px] tabular-nums text-muted sm:pl-0">
                      <span className={`font-sans font-medium ${categoryTextClass(article.category.slug)}`}>
                        {article.category.name}
                      </span>
                      <span>{formatDate(article.createdAt)}</span>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>

            {previewArticle && (
              <aside className="hidden lg:col-span-4 lg:block">
                <div className="surface-card sticky top-24 rounded-2xl p-6">
                  <div key={previewArticle.slug} className="panel-rise">
                    <div className="flex items-center justify-between text-[12px] text-muted">
                      <span className="inline-flex items-center gap-2 font-medium text-ink">
                        <BookOpen size={15} strokeWidth={1.6} className="text-brand-ink" aria-hidden="true" />
                        Pratinjau ringkas
                      </span>
                      <span className="font-mono tabular-nums">
                        {previewArticle.readCount.toLocaleString("id-ID")} dibaca
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-[24px] leading-[1.18] tracking-[-0.015em] text-ink">
                      {previewArticle.title}
                    </h3>
                    <p className="mt-3 text-[14px] leading-[1.6] text-muted">
                      {previewArticle.summary}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-line pt-4 text-[12px] text-muted">
                      <span>{previewArticle.author.name}</span>
                      <span className="font-mono tabular-nums">
                        {formatDate(previewArticle.createdAt)}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/artikel/${previewArticle.slug}`}
                    data-fill
                    className="btn-fill mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-medium text-white"
                  >
                    <span className="btn-fill-bg" aria-hidden="true" />
                    <span>Baca selengkapnya</span>
                    <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
                  </Link>
                </div>
              </aside>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
