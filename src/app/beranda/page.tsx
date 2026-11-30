import Link from "next/link";
import ArticleBrowser from "@/components/ArticleBrowser";
import CategoryTabs from "@/components/CategoryTabs";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ParticleBackground from "@/components/ParticleBackground";
import Reveal from "@/components/Reveal";
import Ribbon3DBackground from "@/components/Ribbon3DBackground";
import ScrollMotionBlur from "@/components/ScrollMotionBlur";
import { articles, categories } from "@/lib/data";

export default function Beranda() {
  const cardArticles = articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    summary: a.summary,
    category: a.category,
    author: a.author,
    createdAt: a.createdAt,
    readCount: a.readCount,
  }));

  return (
    <>
      <Navbar />
      <main className="relative px-4 pb-24 lg:px-[120px]">
        {/* Panel tengah lebih lebar dari konten (margin 88px vs konten 120px) dengan fill lebih tipis dari Navbar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-2 right-2 z-0 border-x border-line/40 bg-paper/45 backdrop-blur-sm lg:left-[88px] lg:right-[88px]"
        />

        {/* Bagian 1: Artikel Wiki — background 3D Twisted Ribbon */}
        <section
          id="artikel"
          className="relative -mx-4 overflow-x-clip px-4 pt-12 pb-16 scroll-mt-16 lg:-mx-[120px] lg:px-[120px]"
        >
          <Ribbon3DBackground />
          <ArticleBrowser articles={cardArticles} />
        </section>

        {/* Bagian 2: Kategori — background partikel titik */}
        <section
          id="kategori"
          className="relative isolate -mx-4 mt-8 scroll-mt-24 overflow-hidden border-t border-line/60 px-4 pt-16 pb-20 lg:-mx-[120px] lg:px-[120px]"
        >
          <ParticleBackground />
          <ScrollMotionBlur>
          <div className="relative z-10">
            <Reveal>
              <h2 className="text-center text-5xl font-bold sm:text-6xl">Kategori Artikel</h2>
              <p className="mt-3 text-center text-[13px] leading-4 text-muted">
                Telusuri informasi akademik dan kegiatan mahasiswa Universitas Muria Kudus berdasarkan topik.
              </p>
            </Reveal>

            <CategoryTabs articles={cardArticles} />
          </div>
          </ScrollMotionBlur>
        </section>

        {/* Bagian 3: Tentang Wiki UMK — background partikel titik */}
        <section
          id="tentang"
          className="relative isolate -mx-4 mt-8 scroll-mt-24 overflow-hidden border-t border-line/60 px-4 pt-16 pb-12 lg:-mx-[120px] lg:px-[120px]"
        >
          <ParticleBackground />
          <ScrollMotionBlur>
          <div className="relative z-10">
            <Reveal>
              <h2 className="text-[24px] font-bold leading-[29px]">Tentang Wiki UMK</h2>
              <p className="mt-3 text-[13px] leading-4 text-muted">
                Platform arsip pengetahuan dan informasi akademik mahasiswa Universitas Muria Kudus.
              </p>
            </Reveal>

            <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Reveal delayMs={60}>
                  <div className="liquid-glass rounded-[14px] p-6">
                  <h3 className="text-[15px] font-bold leading-[18px] text-ink">
                    Apa itu Wiki UMK?
                  </h3>
                  <p className="mt-3 text-[13px] leading-6 text-muted">
                    Wiki UMK adalah pusat dokumentasi dan informasi kampus yang dirancang untuk
                    memudahkan mahasiswa Universitas Muria Kudus menemukan pengumuman akademik,
                    jadwal penting, informasi beasiswa, panduan tugas akhir, serta agenda kegiatan
                    organisasi kemahasiswaan dalam satu tempat yang rapi dan mudah dicari.
                  </p>
                  </div>
                </Reveal>

                <Reveal delayMs={140}>
                  <div className="liquid-glass rounded-[14px] p-6">
                  <h3 className="text-[15px] font-bold leading-[18px] text-ink">
                    Ruang Lingkup Informasi
                  </h3>
                  <ul className="mt-3 space-y-2.5 text-[13px] leading-5 text-muted">
                    <li>
                      <span className="font-medium text-ink">Akademik:</span> kalender akademik,
                      jadwal UTS/UAS, beasiswa, KKN, dan panduan penulisan ilmiah.
                    </li>
                    <li>
                      <span className="font-medium text-ink">Organisasi:</span> kegiatan UKM,
                      lomba mahasiswa, seminar, dan pelatihan kepemimpinan.
                    </li>
                    <li>
                      <span className="font-medium text-ink">Lainnya:</span> pengumuman fasilitas
                      kampus, perpustakaan digital, dan informasi umum mahasiswa.
                    </li>
                  </ul>
                  </div>
                </Reveal>

                <Reveal delayMs={220}>
                  <div className="liquid-glass rounded-[14px] p-6">
                  <h3 className="text-[15px] font-bold leading-[18px] text-ink">
                    Pengelolaan Konten
                  </h3>
                  <p className="mt-3 text-[13px] leading-6 text-muted">
                    Seluruh artikel ditulis dalam format Markdown agar struktur panduan, daftar
                    ketentuan, dan tautan rujukan tetap konsisten serta nyaman dibaca di perangkat
                    desktop maupun seluler.
                  </p>
                  </div>
                </Reveal>
              </div>

              <aside className="space-y-6">
                <Reveal delayMs={100}>
                  <div className="liquid-glass rounded-[14px] p-6">
                  <h3 className="text-[15px] font-bold leading-[18px] text-ink">
                    Ringkasan Arsip
                  </h3>
                  <dl className="mt-4 space-y-3 text-[13px]">
                    <div className="flex items-center justify-between border-b border-line/60 pb-2.5">
                      <dt className="text-muted">Total Artikel</dt>
                      <dd className="font-medium text-ink">{articles.length}</dd>
                    </div>
                    <div className="flex items-center justify-between border-b border-line/60 pb-2.5">
                      <dt className="text-muted">Kategori Aktif</dt>
                      <dd className="font-medium text-ink">{categories.length}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="text-muted">Institusi</dt>
                      <dd className="font-medium text-ink">UMK</dd>
                    </div>
                  </dl>
                  </div>
                </Reveal>

                <Reveal delayMs={180}>
                  <div className="liquid-glass rounded-[14px] p-6">
                  <h3 className="text-[15px] font-bold leading-[18px] text-ink">
                    Tautan Cepat
                  </h3>
                  <div className="mt-4 flex flex-col gap-2.5">
                    <Link
                      href="/beranda"
                      className="inline-flex h-9 items-center justify-center rounded-md bg-dark px-4 text-[13px] text-paper transition-opacity hover:opacity-90"
                    >
                      Semua Artikel
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex h-9 items-center justify-center rounded-md border border-line bg-chrome px-4 text-[13px] text-ink transition-colors hover:bg-fill"
                    >
                      Masuk Akun
                    </Link>
                  </div>
                  </div>
                </Reveal>
              </aside>
            </div>
          </div>
          </ScrollMotionBlur>
        </section>
      </main>
      <Footer />
    </>
  );
}
