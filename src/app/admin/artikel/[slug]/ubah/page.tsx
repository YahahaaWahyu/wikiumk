import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleForm from "@/components/ArticleForm";
import { findArticle, getCategories, getSlugs } from "@/lib/data";

// Params dibaca langsung di komponen, jadi route ini dirender blocking.
// Baris ini mematikan validasi prerender, bukan memblokir navigasi.
export const instant = false;

export async function generateStaticParams() {
  return (await getSlugs()).map((slug) => ({ slug }));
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
      <main className="px-4 pt-12 pb-10 lg:px-[120px]">
        <div className="max-w-[800px]">
          <ArticleForm article={article} categories={categories} />
        </div>
      </main>
      <Footer />
    </>
  );
}
