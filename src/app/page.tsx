import { cacheLife, cacheTag } from "next/cache";
import Footer from "@/components/Footer";
import HomeCanvas from "@/components/HomeCanvas";
import Navbar from "@/components/Navbar";
import { findArticle, getCategories, listArticleSummaries } from "@/lib/articles";
import { listForumCommunities, listForumPosts } from "@/lib/forum";

export default async function Home() {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles", "categories", "forum-posts", "forum-communities");

  const [summaries, categories, forumPostsRes, forumCommunities] = await Promise.all([
    listArticleSummaries(),
    getCategories(),
    listForumPosts({ sort: "top", perPage: 3 }),
    listForumCommunities(),
  ]);

  // Hanya artikel unggulan yang butuh isi lengkap untuk kutipan dan estimasi
  // waktu baca. shortcut: sisanya dikosongkan, naikkan lagi kalau ada bagian baru
  // yang menampilkan isi artikel selain kartu unggulan.
  const featured = [...summaries].sort((a, b) => b.readCount - a.readCount)[0];
  const featuredDetail = featured ? await findArticle(featured.slug) : null;
  const previews = summaries.map((a) => ({
    ...a,
    content: featured && a.slug === featured.slug ? (featuredDetail?.content ?? "") : "",
  }));

  return (
    <>
      <Navbar floating />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <HomeCanvas
          articles={previews}
          categories={categories}
          forumPosts={forumPostsRes.data}
          forumCommunities={forumCommunities}
        />
      </main>
      <Footer />
    </>
  );
}
