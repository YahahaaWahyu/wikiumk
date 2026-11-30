import Link from "next/link";
import type { ArticleSummary } from "@/lib/data";
import { formatDate } from "@/lib/data";

export default function ArticleCard({
  article,
  tall = false,
}: {
  article: ArticleSummary & { readCount?: number };
  tall?: boolean;
}) {
  return (
    <article
      className={[
        "liquid-glass flex flex-col rounded-[14px] transition-transform duration-200 hover:-translate-y-0.5",
        tall ? "min-h-[280px] p-8" : "p-6",
      ].join(" ")}
    >
      <span className="w-fit rounded-[10px] border border-line/60 bg-chrome/70 px-[10px] py-[3px] text-[11px] leading-[14px] text-muted">
        {article.category.name}
      </span>

      <h2
        className={[
          "mt-3 font-bold",
          tall ? "text-[18px] leading-[23px]" : "text-[15px] leading-[18px]",
        ].join(" ")}
      >
        <Link href={`/artikel/${article.slug}`} className="hover:underline">
          {article.title}
        </Link>
      </h2>

      <p
        className={[
          "flex-1 text-muted",
          tall
            ? "mt-6 text-[14px] leading-6"
            : "mt-4 line-clamp-3 text-[13px] leading-5",
        ].join(" ")}
      >
        {article.summary}
      </p>

      <p
        className={[
          "flex items-baseline justify-between border-t border-line/50 pt-3 text-[11px] leading-[13px] text-muted",
          tall ? "mt-8" : "mt-6",
        ].join(" ")}
      >
        <span>
          {article.author.name} - {formatDate(article.createdAt)}
        </span>
        {typeof article.readCount === "number" && <span>{article.readCount} dibaca</span>}
      </p>
    </article>
  );
}
