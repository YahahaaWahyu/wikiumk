import ArticleBrowser from "@/components/ArticleBrowser";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getCategories, listAllArticles } from "@/lib/articles";

// Datanya dibaca dari database per-request supaya halaman publik selalu sama
// dengan yang dikelola admin. Baris ini mematikan validasi instant-navigation.
export const instant = false;

export default async function Beranda() {
  const [articles, categories] = await Promise.all([listAllArticles(), getCategories()]);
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

        {/* Bagian Artikel Wiki, saringan kategori menyatu di dalam pita pencarian */}
        <section
          id="artikel"
          className="relative -mx-4 overflow-x-clip px-4 pt-12 pb-16 scroll-mt-32 lg:-mx-[120px] lg:px-[120px]"
        >
          <ArticleBrowser articles={cardArticles} categories={categories} />
        </section>
      </main>
      <Footer />
    </>
  );
}
