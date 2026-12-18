import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import ArticleBrowser from "@/components/ArticleBrowser";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getCategories, listArticleSummaries } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Jelajah Artikel",
  description:
    "Telusuri pengumuman akademik, panduan tugas akhir, dan agenda organisasi mahasiswa Universitas Muria Kudus.",
};

async function CachedBerandaContent() {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles", "categories");

  const [articles, categories] = await Promise.all([
    listArticleSummaries(),
    getCategories(),
  ]);

  const cardArticles = articles.map((a) => ({
    slug: a.slug,
    title: a.title,
    summary: a.summary,
    category: a.category,
    author: a.author,
    createdAt: a.createdAt,
    readCount: a.readCount,
  }));

  return <ArticleBrowser articles={cardArticles} categories={categories} />;
}

export default async function Beranda() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <Suspense
          fallback={
            <div className="mx-auto w-full max-w-[1380px] px-4 py-12 sm:px-6 lg:px-10">
              <div className="h-10 w-56 rounded-xl bg-chrome" />
              <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="h-48 rounded-2xl bg-chrome md:col-span-2" />
                <div className="h-44 rounded-2xl bg-chrome" />
                <div className="h-44 rounded-2xl bg-chrome" />
              </div>
            </div>
          }
        >
          <CachedBerandaContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
