import Footer from "@/components/Footer";
import HomeCanvas from "@/components/HomeCanvas";
import Navbar from "@/components/Navbar";
import { getCategories, listAllArticles } from "@/lib/articles";
// shortcut: memakai data contoh statis sementara hingga src/lib/forum.ts tersedia.
import { listForumCommunities, listForumPosts } from "@/lib/forum-data";

// Data dibaca per permintaan agar jumlah baca dan daftar artikel selalu segar.
export const instant = false;

export default async function Home() {
  const [articles, categories] = await Promise.all([
    listAllArticles(),
    getCategories(),
  ]);

  // Hanya artikel unggulan yang butuh isi lengkap untuk kutipan dan estimasi
  // waktu baca. shortcut: sisanya dikosongkan, naikkan lagi kalau ada bagian baru
  // yang menampilkan isi artikel selain kartu unggulan.
  const featured = [...articles].sort((a, b) => b.readCount - a.readCount)[0];
  const previews = featured
    ? articles.map((a) => (a.slug === featured.slug ? a : { ...a, content: "" }))
    : articles;
  const forumPosts = listForumPosts({ sort: "top", perPage: 3 }).data;
  const forumCommunities = listForumCommunities();

  return (
    <>
      <Navbar floating />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <HomeCanvas
          articles={previews}
          categories={categories}
          forumPosts={forumPosts}
          forumCommunities={forumCommunities}
        />
      </main>
      <Footer />
    </>
  );
}
