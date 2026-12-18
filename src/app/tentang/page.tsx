import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import Link from "next/link";
import { ArrowRight, BookMarked, Compass, FileCode2 } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { site } from "@/data/site";
import { getCategories, listArticleSummaries } from "@/lib/articles";
import { categoryDotClass } from "@/lib/data";

export const metadata: Metadata = {
  title: "Tentang PojokUMK",
  description:
    "Mengenal PojokUMK sebagai pusat arsip pengetahuan akademik dan informasi kegiatan mahasiswa Universitas Muria Kudus.",
};

export default async function TentangPage() {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles", "categories");

  const [articles, categories] = await Promise.all([
    listArticleSummaries(),
    getCategories(),
  ]);

  const totalReads = articles.reduce((sum, a) => sum + a.readCount, 0);

  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-[1380px] px-4 pt-10 pb-24 sm:px-6 lg:px-10">
          {/* Manifesto editorial bergaya halaman tentang WeTransfer */}
          <section className="max-w-[880px]">
            <p className="text-[13px] font-medium text-brand-ink">Tentang Platform</p>
            <h1
              data-split="lines"
              data-intro
              className="mt-3 font-serif text-[36px] leading-[1.06] tracking-[-0.028em] text-ink sm:text-[52px]"
            >
              Satu ruang rujukan untuk seluruh dinamika akademik Universitas Muria Kudus.
            </h1>
            <p className="mt-5 max-w-[56ch] text-[17px] leading-[1.6] text-muted">
              PojokUMK menghimpun pengumuman resmi fakultas, jadwal ujian, informasi beasiswa, panduan tugas akhir, serta agenda organisasi kemahasiswaan agar mudah ditelusuri dari ponsel maupun komputer.
            </p>
          </section>

          {/* Pita angka nyata */}
          <section
            aria-label="Ringkasan statistik arsip"
            data-reveal="up"
            data-intro
            data-delay="0.06"
            className="surface-card mt-12 grid grid-cols-1 divide-y divide-line rounded-2xl p-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0"
          >
            <div className="pb-5 sm:pr-6 sm:pb-0">
              <p className="font-mono text-[34px] font-medium leading-none tabular-nums text-ink sm:text-[42px]">
                {articles.length}
              </p>
              <p className="mt-3 text-[14px] text-muted">Artikel dan panduan terbit</p>
            </div>
            <div className="py-5 sm:px-6 sm:py-0">
              <p className="font-mono text-[34px] font-medium leading-none tabular-nums text-ink sm:text-[42px]">
                {categories.length}
              </p>
              <p className="mt-3 text-[14px] text-muted">Kategori informasi terstruktur</p>
            </div>
            <div className="pt-5 sm:pl-6 sm:pt-0">
              <p className="font-mono text-[34px] font-medium leading-none tabular-nums text-ink sm:text-[42px]">
                {totalReads.toLocaleString("id-ID")}
              </p>
              <p className="mt-3 text-[14px] text-muted">Pembacaan artikel tercatat</p>
            </div>
          </section>

          {/* Grid bento tujuan dan arsitektur konten */}
          <section data-reveal="up" className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="surface-card rounded-2xl p-6 lg:col-span-7">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chrome text-brand-ink">
                <Compass size={20} strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-serif text-[26px] leading-[1.2] tracking-[-0.015em] text-ink">
                Mengapa PojokUMK dibangun
              </h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-muted">
                Informasi kampus sering tersebar di banyak grup pesan dan pengumuman sementara yang cepat tenggelam. PojokUMK mengarsipkan setiap panduan penting dalam halaman web permanen yang dapat dicari dengan kata kunci, disaring menurut tahun atau kategori, dan dibagikan lewat tautan langsung.
              </p>
            </div>

            <div className="surface-card rounded-2xl p-6 lg:col-span-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-chrome text-brand-ink">
                <FileCode2 size={20} strokeWidth={1.6} aria-hidden="true" />
              </div>
              <h2 className="mt-5 font-serif text-[26px] leading-[1.2] tracking-[-0.015em] text-ink">
                Format Markdown & MDX
              </h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-muted">
                Seluruh artikel disunting dalam Markdown dengan dukungan tabel ketentuan, rumus matematika KaTeX, diagram alir Mermaid, serta blok kode sehingga dokumen teknis maupun pengumuman tetap rapi di semua ukuran layar.
              </p>
            </div>
          </section>

          {/* Ruang lingkup kategori */}
          <section className="mt-12">
            <h2 className="font-serif text-[28px] tracking-[-0.02em] text-ink">
              Ruang lingkup direktori
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {site.scopes.map((scope) => {
                const cat = categories.find((c) => c.slug === scope.slug);
                return (
                  <Link
                    key={scope.slug}
                    href={`/beranda?category=${scope.slug}`}
                    className="surface-card group flex flex-col justify-between rounded-2xl p-6 transition-[border-color,background-color,box-shadow] duration-150 hover:border-line-strong hover:bg-chrome/45 hover:shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink">
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${categoryDotClass(scope.slug)}`}
                            aria-hidden="true"
                          />
                          {scope.title}
                        </span>
                        <span className="font-mono text-[12px] tabular-nums text-muted">
                          {cat?.articleCount ?? 0} artikel
                        </span>
                      </div>
                      <p className="mt-3 text-[14px] leading-[1.6] text-muted">
                        {scope.summary}
                      </p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-2 text-[13px] font-medium text-brand-ink">
                      <span>Buka kategori</span>
                      <ArrowRight
                        size={15}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className="transition-transform duration-150 group-hover:translate-x-1"
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Pita ajakan aksi penutup */}
          <section className="surface-card mt-12 flex flex-col gap-6 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-chrome text-brand-ink sm:flex">
                <BookMarked size={20} strokeWidth={1.6} aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[20px] font-semibold text-ink">
                  Mulai telusuri arsip kampus
                </h2>
                <p className="mt-1 text-[14px] text-muted">
                  {process.env.NODE_ENV === "development"
                    ? "Temukan informasi perkuliahan terbaru atau pelajari dokumentasi API terbuka kami."
                    : "Temukan informasi perkuliahan, jadwal akademik, beasiswa, dan kegiatan kampus terbaru."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/beranda"
                data-fill
                className="btn-fill inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white"
              >
                <span className="btn-fill-bg" aria-hidden="true" />
                <span>Jelajah Artikel</span>
              </Link>
              {process.env.NODE_ENV === "development" && (
                <Link
                  href="/docs"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-chrome px-5 text-[14px] font-medium text-ink transition-[background-color,border-color,box-shadow] duration-150 hover:border-line-strong hover:bg-fill hover:shadow-xs"
                >
                  Dokumentasi API
                </Link>
              )}
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
