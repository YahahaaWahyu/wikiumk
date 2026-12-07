import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ArticleSummary } from "@/lib/data";
import { categoryDotClass, formatDate } from "@/lib/data";

export default function ArticleCard({
  article,
  variant = "default",
}: {
  article: ArticleSummary & { readCount?: number };
  variant?: "default" | "featured" | "row";
}) {
  const dot = categoryDotClass(article.category.slug);
  const readCountText =
    typeof article.readCount === "number"
      ? `${article.readCount.toLocaleString("id-ID")} dibaca`
      : null;

  if (variant === "row") {
    return (
      <Link
        href={`/artikel/${article.slug}`}
        data-touch-item="row"
        className="group flex flex-col gap-2 border-b border-line px-4 py-4 transition-colors duration-150 last:border-b-0 hover:bg-chrome/60 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[12px] text-muted">
            <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} aria-hidden="true" />
            <span>{article.category.name}</span>
          </div>
          <h2 className="mt-1 truncate text-[16px] font-medium leading-snug text-ink transition-colors duration-150 group-hover:text-brand-ink">
            {article.title}
          </h2>
          <p className="mt-1 line-clamp-1 text-[14px] text-muted">{article.summary}</p>
        </div>

        <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
          <div className="flex items-center gap-3 font-mono text-[12px] tabular-nums text-muted">
            <span>{formatDate(article.createdAt)}</span>
            {readCountText && <span>{readCountText}</span>}
          </div>
          <ArrowUpRight
            size={16}
            strokeWidth={1.6}
            aria-hidden="true"
            className="text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
          />
        </div>
      </Link>
    );
  }

  if (variant === "featured") {
    return (
      <Link
        href={`/artikel/${article.slug}`}
        data-touch-item="card"
        className="surface-card group flex flex-col justify-between rounded-2xl p-6 transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-sm lg:flex-row lg:gap-8"
      >
        <div className="flex flex-col justify-between lg:w-3/5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-line bg-chrome/70 px-3 py-1 text-[12px] font-medium text-ink">
              <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
              <span>{article.category.name}</span>
            </div>

            <h2 className="mt-4 font-serif text-[26px] leading-[1.16] tracking-[-0.02em] text-ink transition-colors duration-150 group-hover:text-brand-ink sm:text-[32px]">
              {article.title}
            </h2>
          </div>

          <div className="mt-6 flex items-center gap-2 text-[13px] font-medium text-brand-ink">
            <span>Baca artikel lengkap</span>
            <ArrowUpRight
              size={16}
              strokeWidth={1.6}
              aria-hidden="true"
              className="transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-col justify-between border-t border-line pt-5 lg:mt-0 lg:w-2/5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
          <p className="text-[15px] leading-[1.6] text-muted">{article.summary}</p>
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-[12px] text-muted">
            <span className="truncate font-medium text-ink">{article.author.name}</span>
            <span className="flex shrink-0 items-center gap-3 font-mono tabular-nums">
              <span>{formatDate(article.createdAt)}</span>
              {readCountText && <span>{readCountText}</span>}
            </span>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/artikel/${article.slug}`}
      data-touch-item="card"
      className="surface-card group flex h-full flex-col rounded-2xl p-6 transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-sm"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-md border border-line bg-chrome/70 px-3 py-1 text-[12px] font-medium text-ink">
          <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
          <span>{article.category.name}</span>
        </span>
        <ArrowUpRight
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
          className="text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
        />
      </div>

      <h2 className="mt-4 text-[18px] font-medium leading-[1.35] tracking-[-0.015em] text-ink transition-colors duration-150 group-hover:text-brand-ink">
        {article.title}
      </h2>

      <p className="mt-3 flex-1 line-clamp-3 text-[14px] leading-[1.6] text-muted">
        {article.summary}
      </p>

      <div className="mt-6 flex items-center justify-between gap-3 border-t border-line pt-4 text-[12px] text-muted">
        <span className="truncate">{article.author.name}</span>
        <span className="flex shrink-0 items-center gap-3 font-mono tabular-nums">
          <span>{formatDate(article.createdAt)}</span>
          {readCountText && <span>{readCountText}</span>}
        </span>
      </div>
    </Link>
  );
}
