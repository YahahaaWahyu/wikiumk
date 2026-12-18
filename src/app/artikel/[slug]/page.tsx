import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, Eye } from "lucide-react";
import { MDXRemote } from "next-mdx-remote/rsc";
import ArticleOutline from "@/components/ArticleOutline";
import Footer from "@/components/Footer";
import KatexLink from "@/components/KatexLink";
import Navbar from "@/components/Navbar";
import { mdxComponents } from "@/components/mdx";
import { findArticle, listArticleSummaries } from "@/lib/articles";
import { categoryTextClass, formatDate } from "@/lib/data";
import { mdxOptions } from "@/lib/mdx-options";

export async function generateStaticParams() {
  try {
    const articles = await listArticleSummaries();
    return articles.map((a) => ({ slug: a.slug }));
  } catch {
    return [];
  }
}

async function CachedArticleProse({
  slug,
  content,
  updatedAt,
}: {
  slug: string;
  content: string;
  updatedAt: string;
}) {
  "use cache";
  cacheLife("days");
  cacheTag("articles", `article-${slug}`, `article-prose-${slug}-${updatedAt}`);

  return (
    <MDXRemote
      source={content}
      components={mdxComponents}
      options={mdxOptions}
    />
  );
}

async function CachedArticleShell({ slug }: { slug: string }) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles", `article-${slug}`);

  const article = await findArticle(slug);
  if (!article) return null;

  const readCount = article.readCount;
  const wasUpdated = article.updatedAt !== article.createdAt;
  const wordCount = article.content.trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));
  const hasMath = /\$\$|\$[^\s$\n]/.test(article.content);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.createdAt,
    dateModified: article.updatedAt,
    author: {
      "@type": "Person",
      name: article.author.name,
    },
  };

  return (
    <>
      {hasMath && <KatexLink />}
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <article className="mx-auto w-full max-w-[1160px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
          >
            <Link
              href="/beranda"
              className="inline-flex min-h-[32px] items-center rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              Jelajah
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href={`/beranda?category=${article.category.slug}`}
              className="inline-flex min-h-[32px] items-center rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              {article.category.name}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="truncate px-1 text-ink">{article.title}</span>
          </nav>

          <header className="mt-6 max-w-[780px] border-b border-line pb-8">
            <Link
              href={`/beranda?category=${article.category.slug}`}
              className={`inline-flex items-center text-[13px] font-medium underline-offset-4 hover:underline ${categoryTextClass(article.category.slug)}`}
            >
              {article.category.name}
            </Link>

            <h1
              data-split="lines"
              data-intro
              className="mt-4 font-serif text-[32px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[42px]"
            >
              {article.title}
            </h1>

            {article.summary && (
              <p className="mt-4 text-[17px] leading-[1.55] text-muted">
                {article.summary}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-muted">
              <span className="font-medium text-ink">{article.author.name}</span>
              <span className="font-mono text-[12px] tabular-nums">
                {formatDate(article.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] tabular-nums">
                <Eye size={14} strokeWidth={1.6} aria-hidden="true" />
                {readCount} dibaca
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-[12px] tabular-nums">
                <Clock size={14} strokeWidth={1.6} aria-hidden="true" />
                {readMinutes} mnt baca
              </span>
            </div>
          </header>

          <div className="mt-10 grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,720px)_256px] xl:justify-between">
            <div>
              <div
                id="article-prose"
                data-reveal="fade"
                data-intro
                data-delay="0.08"
                className="max-w-[720px] text-[16px] leading-[1.7] break-words sm:text-[17px]"
              >
                <CachedArticleProse
                  slug={article.slug}
                  content={article.content}
                  updatedAt={article.updatedAt}
                />
              </div>

              {wasUpdated && (
                <p className="mt-10 border-t border-line pt-4 font-mono text-[12px] tabular-nums text-muted">
                  Terakhir diperbarui {formatDate(article.updatedAt)}
                </p>
              )}

              <div className="surface-card mt-12 flex flex-col gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[12px] font-medium text-muted">Lanjutkan membaca</p>
                  <p className="mt-1 text-[16px] font-medium text-ink">
                    Lihat informasi lain dalam kategori {article.category.name}
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/beranda?category=${article.category.slug}`}
                    data-fill
                    className="btn-fill inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-medium text-white"
                  >
                    <span className="btn-fill-bg" aria-hidden="true" />
                    <span>Kategori {article.category.name}</span>
                    <ArrowRight size={15} strokeWidth={1.6} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/beranda"
                    className="group inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[13px] font-medium text-ink transition-[background-color,border-color,box-shadow] duration-150 hover:border-line-strong hover:bg-fill hover:shadow-xs"
                  >
                    <ArrowLeft
                      size={15}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="transition-transform duration-150 group-hover:-translate-x-0.5"
                    />
                    <span>Semua artikel</span>
                  </Link>
                </div>
              </div>
            </div>

            <ArticleOutline
              slug={article.slug}
              meta={{
                categoryName: article.category.name,
                categorySlug: article.category.slug,
                authorName: article.author.name,
                createdAt: formatDate(article.createdAt),
                readCount,
                readMinutes,
              }}
            />
          </div>
        </article>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </main>
      <Footer />
    </>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await findArticle(slug);
  if (!article) return { title: "Artikel tidak ditemukan" };
  const base = article.summary || `Panduan ${article.title} di PojokUMK`;
  const description =
    base.length < 55
      ? `${base} Informasi ${article.category.name} di PojokUMK Universitas Muria Kudus.`.slice(
          0,
          160,
        )
      : base;
  return {
    title: article.title,
    description,
    openGraph: { type: "article", url: `/artikel/${slug}` },
    twitter: { card: "summary_large_image" },
  };
}

async function ResolvedArticle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const view = await CachedArticleShell({ slug });
  if (!view) notFound();
  return view;
}

export default function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <>
          <Navbar />
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
            <div className="mx-auto w-full max-w-[1160px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
              <div className="h-6 w-48 rounded bg-chrome" />
              <div className="mt-6 h-12 max-w-[640px] rounded-xl bg-chrome" />
            </div>
          </main>
          <Footer />
        </>
      }
    >
      <ResolvedArticle params={params} />
    </Suspense>
  );
}
