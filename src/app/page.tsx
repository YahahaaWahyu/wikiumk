import HeroMarquee from "@/components/HeroMarquee";
import ThemeToggle from "@/components/ThemeToggle";
import { listAllArticles } from "@/lib/articles";

// Kartu marquee menampilkan hitungan baca terbaru, jadi dibaca dari database
// per-request. Baris ini mematikan validasi instant-navigation.
export const instant = false;

export default async function Home() {
  const articles = await listAllArticles();

  return (
    <main className="relative">
      {/* Toggle floating di pojok kanan atas, sama posisinya dengan navbar halaman lain */}
      <div className="absolute right-6 top-5 z-20 lg:right-[120px]">
        <ThemeToggle variant="hero" />
      </div>
      <HeroMarquee articles={articles} />
    </main>
  );
}
