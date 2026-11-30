import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleForm from "@/components/ArticleForm";
import { getCategories } from "@/lib/articles";

export const metadata = { title: "Buat artikel baru | Wiki UMK" };

// Route ini membaca kategori dari database per-request, bukan shell statis.
export const instant = false;

export default async function NewArticle() {
  const categories = await getCategories();

  return (
    <>
      <Navbar variant="admin" />
      <main className="px-4 pt-12 pb-10 lg:px-[120px]">
        <div className="max-w-[800px]">
          <ArticleForm mode="new" categories={categories} />
        </div>
      </main>
      <Footer />
    </>
  );
}
