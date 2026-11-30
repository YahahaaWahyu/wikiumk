import Link from "next/link";
import { articles, formatDate } from "@/lib/data";

// Grid statis pengganti marquee. Dua belas artikel terbaru, empat baris hanya di layar lebar.
const heroArticles = articles.slice(0, 12);

function HeroCard({ article }: { article: (typeof articles)[number] }) {
  return (
    <Link
      href={`/artikel/${article.slug}`}
      className="block rounded-xl border border-line bg-white p-4 transition-colors duration-150 hover:bg-chrome dark:bg-chrome dark:hover:bg-fill"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-lg bg-chrome px-2 py-0.5 text-[12px] leading-4 text-muted dark:bg-fill">
          {article.category.name}
        </span>
        <span className="font-mono text-[12px] leading-4 tabular-nums text-muted">
          {article.readCount} dibaca
        </span>
      </div>
      <h2 className="mt-3 line-clamp-2 text-[15px] font-medium leading-5 text-ink">
        {article.title}
      </h2>
      <p className="mt-2 font-mono text-[12px] leading-4 tabular-nums text-muted">
        {formatDate(article.createdAt)}
      </p>
    </Link>
  );
}

export default function HeroMarquee() {
  return (
    <section className="relative min-h-screen overflow-hidden bg-paper text-ink">
      <div className="grid grid-cols-2 gap-3 px-4 pt-20 sm:px-6 lg:grid-cols-4 lg:gap-4 lg:px-[120px]">
        {heroArticles.map((article, idx) => (
          <div key={article.slug} className={idx >= 8 ? "hidden lg:block" : undefined}>
            <HeroCard article={article} />
          </div>
        ))}
      </div>

      {/* Scrim netral dari bawah, supaya paragraf dan tombol tetap terbaca di atas kartu */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-112 bg-gradient-to-t from-paper from-70% to-transparent"
      />

      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-4 pb-16 sm:px-6 lg:px-[120px] lg:pb-24">
        <div className="pointer-events-auto w-fit">
          <h1 className="-mb-10 max-w-xl sm:-mb-14">
            {/* Logo SVG tidak diolah next/image, jadi img biasa yang dipakai. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo-wikiumk-fix.svg" alt="Wiki UMK" className="block h-36 w-auto dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo-dark.svg" alt="" aria-hidden className="hidden h-36 w-auto dark:block" />
          </h1>

          <p className="mt-3 max-w-md text-[15px] leading-6 text-muted">
            Kumpulan artikel terbaru, panduan akademik, dan informasi kegiatan mahasiswa Universitas Muria Kudus
          </p>

          <div className="mt-6">
            <Link
              href="/beranda"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-[13px] font-medium text-white transition-opacity duration-150 hover:opacity-90"
            >
              Jelajahi Artikel
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
