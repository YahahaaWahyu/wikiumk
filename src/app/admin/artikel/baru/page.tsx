import type { Metadata } from "next";
import ArticleForm from "@/components/ArticleForm";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getCategories } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Buat Artikel Baru",
  description: "Tulis dan terbitkan artikel baru di PojokUMK.",
};

export const instant = false;

export default async function NewArticle() {
  const categories = await getCategories();

  return (
    <>
      <Navbar variant="admin" />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <div data-reveal="up" data-intro className="mx-auto w-full max-w-[1160px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
          <ArticleForm mode="new" categories={categories} />
        </div>
      </main>
      <Footer />
    </>
  );
}
