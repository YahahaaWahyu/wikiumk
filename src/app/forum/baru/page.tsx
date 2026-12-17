import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ForumRightRail from "@/components/forum/ForumRightRail";
import PostForm from "@/components/forum/PostForm";
import { listForumCategories, listForumCommunities } from "@/lib/forum";

export const metadata: Metadata = {
  title: "Buat Postingan Forum",
  description: "Mulai diskusi baru secara anonim di salah satu komunitas f/ PojokUMK.",
};

export const instant = false;

type Params = { [key: string]: string | string[] | undefined };

export default async function ForumNewPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  const defaultCommunity =
    typeof sp.komunitas === "string"
      ? sp.komunitas
      : typeof sp.community === "string"
        ? sp.community
        : "";

  const categories = await listForumCategories();
  const communities = await listForumCommunities();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto w-full max-w-[1160px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link
              href={defaultCommunity ? `/f/${defaultCommunity}` : "/forum"}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>{defaultCommunity ? `Kembali ke f/${defaultCommunity}` : "Kembali ke Forum"}</span>
            </Link>
          </nav>

          <header className="mt-4 border-b border-line pb-6">
            <h1
              data-split="lines"
              data-intro
              className="font-serif text-[30px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[38px]"
            >
              Buat Postingan
            </h1>
            <p className="mt-2 max-w-[54ch] text-[15px] text-muted">
              Pilih komunitas f/ dan kategori topik yang sesuai sebelum menerbitkan diskusi Anda.
            </p>
          </header>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <div data-reveal="up" data-intro>
              <PostForm
                categories={categories}
                communities={communities}
                defaultCommunity={defaultCommunity}
              />
            </div>

            <ForumRightRail communities={communities} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
