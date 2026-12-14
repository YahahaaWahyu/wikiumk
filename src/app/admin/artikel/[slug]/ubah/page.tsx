import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleForm from "@/components/ArticleForm";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { findArticle, getCategories } from "@/lib/articles";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await findArticle(slug);
  return {
    title: article ? `Ubah ${article.title}` : "Ubah Artikel",
    description: "Sunting konten dan ringkasan artikel PojokUMK.",
  };
}

export default async function EditArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [article, categories] = await Promise.all([
    findArticle(slug),
    getCategories(),
  ]);
  if (!article) notFound();

  return (
    <>
      <Navbar variant="admin" />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <div data-reveal="up" data-intro className="mx-auto w-full max-w-[1160px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
          <ArticleForm mode="edit" article={article} categories={categories} />
        </div>
      </main>
      <Footer />
    </>
  );
}
