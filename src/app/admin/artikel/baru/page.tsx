import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ArticleForm from "@/components/ArticleForm";
import { getCategories } from "@/lib/data";

export const metadata = { title: "Buat artikel baru | Wiki UMK" };

export default async function NewArticle() {
  const categories = await getCategories();

  return (
    <>
      <Navbar variant="admin" />
      <main className="px-4 pt-12 pb-10 lg:px-[120px]">
        <div className="max-w-[800px]">
          <ArticleForm categories={categories} />
        </div>
      </main>
      <Footer />
    </>
  );
}
