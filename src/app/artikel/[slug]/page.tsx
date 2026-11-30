import { notFound } from "next/navigation";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import "katex/dist/katex.min.css";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { mdxComponents } from "@/components/mdx";
import { mdxOptions } from "@/lib/mdx-options";
import { articles, categoryChipClass, findArticle, formatDate } from "@/lib/data";

// Semua slug sudah di-prerender dan halaman ini memakai "use cache" — tidak ada
// yang menunggu per-request. Baris ini hanya mematikan validasi, bukan memblokir.
export const instant = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  "use cache";
  const { slug } = await params;
  const article = findArticle(slug);
  if (!article) notFound();

  const wasUpdated = article.updatedAt !== article.createdAt;

  return (
    <>
      <Navbar />
      <main className="mx-auto w-full max-w-[800px] px-4 pt-12 lg:px-0">
        <nav aria-label="Breadcrumb" className="text-[13px] leading-5 text-muted">
          <Link href="/beranda" className="hover:underline">
            Beranda
          </Link>
          {" / "}
          <Link
            href={`/beranda?category=${article.category.slug}#kategori`}
            className="hover:underline"
          >
            {article.category.name}
          </Link>
          {" / "}
          <span>{article.title}</span>
        </nav>

        <h1 className="mt-3 text-[24px] font-semibold leading-8">
          {article.title}
        </h1>

        <p className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-2 text-[13px] leading-5 text-muted">
          <span>{article.author.name}</span>
          <span className="font-mono text-[12px] leading-4 tabular-nums">
            {formatDate(article.createdAt)}
          </span>
          <span className="font-mono text-[12px] leading-4 tabular-nums">
            {article.readCount} dibaca
          </span>
        </p>

        <span
          className={`mt-4 inline-block rounded-lg px-3 py-1 text-[12px] leading-4 ${categoryChipClass(article.category.slug)}`}
        >
          {article.category.name}
        </span>

        <hr className="mt-6 border-line" />

        {/* break-words: warisan overflow-wrap supaya token panjang tanpa spasi
            (tautan, id, kata uji) patah di kolom, bukan menembus keluar. */}
        <div className="mt-8 text-[15px] leading-6 break-words">
          <MDXRemote
            source={article.content}
            components={mdxComponents}
            options={mdxOptions}
          />
        </div>

        {wasUpdated && (
          <p className="mt-10 font-mono text-[12px] leading-4 tabular-nums text-muted">
            Diperbarui {formatDate(article.updatedAt)}
          </p>
        )}
      </main>
      <Footer />
    </>
  );
}
