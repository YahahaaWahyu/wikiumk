import Link from "next/link";
import type { ArticleSummary } from "@/lib/data";
import { categoryChipClass, formatDate } from "@/lib/data";

export default function ArticleCard({
  article,
  tall = false,
  featured = false,
}: {
  article: ArticleSummary & { readCount?: number };
  tall?: boolean;
  featured?: boolean;
}) {
  if (featured) {
    return (
      <article className="surface relative flex h-full min-h-[280px] flex-col rounded-xl p-6 transition-transform duration-150 hover:-translate-y-0.5 lg:flex-row lg:gap-8">
        <div className="flex flex-col lg:w-1/2">
          <span
            className={`w-fit rounded-lg px-3 py-1 text-[12px] leading-4 ${categoryChipClass(article.category.slug)}`}
          >
            {article.category.name}
          </span>
          <h2 className="mt-3 text-[20px] font-medium leading-7">
            <Link
              href={`/artikel/${article.slug}`}
              className="hover:underline after:absolute after:inset-0"
            >
              {article.title}
            </Link>
          </h2>
        </div>
        <div className="mt-4 flex flex-col lg:mt-0 lg:w-1/2 lg:border-l lg:border-line/50 lg:pl-8">
          <p className="flex-1 text-[13px] leading-6 text-muted">{article.summary}</p>
          <p className="mt-6 flex items-baseline justify-between gap-3 border-t border-line/50 pt-3 text-[12px] leading-4 text-muted">
            <span className="truncate">{article.author.name}</span>
            <span className="flex shrink-0 items-baseline gap-2 font-mono tabular-nums">
              <span>{formatDate(article.createdAt)}</span>
              {typeof article.readCount === "number" && <span>{article.readCount} dibaca</span>}
            </span>
          </p>
        </div>
      </article>
    );
  }

  return (
    <article
      className={[
        "surface relative flex h-full flex-col rounded-xl transition-transform duration-150 hover:-translate-y-0.5",
        tall ? "min-h-[280px] p-6" : "p-6",
      ].join(" ")}
    >
      <span
        className={`w-fit rounded-lg px-3 py-1 text-[12px] leading-4 ${categoryChipClass(article.category.slug)}`}
      >
        {article.category.name}
      </span>

      <h2 className="mt-3 text-[15px] font-medium leading-5">
        <Link
          href={`/artikel/${article.slug}`}
          className="hover:underline after:absolute after:inset-0"
        >
          {article.title}
        </Link>
      </h2>

      <p
        className={[
          "flex-1 text-[13px] text-muted",
          tall ? "mt-6 leading-6" : "mt-4 line-clamp-3 leading-5",
        ].join(" ")}
      >
        {article.summary}
      </p>

      <p
        className={[
          "flex items-baseline justify-between gap-3 border-t border-line/50 pt-3 text-[12px] leading-4 text-muted",
          tall ? "mt-8" : "mt-6",
        ].join(" ")}
      >
        <span className="truncate">{article.author.name}</span>
        <span className="flex shrink-0 items-baseline gap-2 font-mono tabular-nums">
          <span>{formatDate(article.createdAt)}</span>
          {typeof article.readCount === "number" && <span>{article.readCount} dibaca</span>}
        </span>
      </p>
    </article>
  );
}
