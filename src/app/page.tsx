import Footer from "@/components/Footer";
import HomeCanvas from "@/components/HomeCanvas";
import Navbar from "@/components/Navbar";
import { getCategories, listAllArticles } from "@/lib/articles";

// Data dibaca per permintaan agar jumlah baca dan daftar artikel selalu segar.
export const instant = false;

export default async function Home() {
  const [articles, categories] = await Promise.all([
    listAllArticles(),
    getCategories(),
  ]);

  return (
    <>
      <Navbar floating />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <HomeCanvas articles={articles} categories={categories} />
      </main>
      <Footer />
    </>
  );
}
