import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Plus } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Pagination from "@/components/Pagination";
import ForumLeftRail from "@/components/forum/ForumLeftRail";
import ForumPostCard from "@/components/forum/ForumPostCard";
import ForumRightRail from "@/components/forum/ForumRightRail";
import { optionalUserId } from "@/lib/api";
import {
  listForumCategories,
  listForumCommunities,
  listForumPosts,
} from "@/lib/forum";
import type { ForumSort } from "@/lib/forum-data";

export const metadata: Metadata = {
  title: "Forum Mahasiswa",
  description: "Ruang diskusi anonim antar mahasiswa Universitas Muria Kudus per komunitas dan topik.",
};

export const instant = false;

type Params = { [key: string]: string | string[] | undefined };

const SORT_OPTIONS: { value: ForumSort; label: string }[] = [
  { value: "latest", label: "Terbaru" },
  { value: "top", label: "Populer" },
  { value: "discussed", label: "Ramai" },
];

export default async function ForumPage({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "";
  const sortParam = typeof sp.sort === "string" ? sp.sort : "latest";
  const sort: ForumSort =
    sortParam === "top" || sortParam === "discussed" ? sortParam : "latest";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);

  const userId = await optionalUserId(await headers());
  const categories = await listForumCategories();
  const communities = await listForumCommunities(userId);
  const { data: posts, pagination } = await listForumPosts({ category, sort, page, userId });

  function buildHref(next: { category?: string; sort?: ForumSort; page?: number }) {
    const p = new URLSearchParams();
    const nextCat = next.category ?? category;
    const nextSort = next.sort ?? sort;
    const nextPage = next.page ?? 1;
    if (nextCat) p.set("category", nextCat);
    if (nextSort !== "latest") p.set("sort", nextSort);
    if (nextPage > 1) p.set("page", String(nextPage));
    const qs = p.toString();
    return qs ? `/forum?${qs}` : "/forum";
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
            <div>
              <h1
                data-split="lines"
                data-intro
                className="font-serif text-[30px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[38px]"
              >
                Forum Mahasiswa
              </h1>
              <p className="mt-2 max-w-[54ch] text-[15px] text-muted">
                Diskusi anonim seputar kuliah, beasiswa, organisasi, dan kehidupan kampus dalam komunitas f/.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href="/f"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill lg:hidden"
              >
                Komunitas
              </Link>
              <Link
                href="/forum/baru"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover"
              >
                <Plus size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>Buat Postingan</span>
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)_300px] lg:items-start">
            <ForumLeftRail communities={communities} activePath="/forum" activeSort={sort} />

            <section aria-label="Feed diskusi forum" className="min-w-0 space-y-4">
              <div
                data-reveal="up"
                data-intro
                className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3"
              >
                <div className="flex flex-wrap items-center gap-1">
                  {SORT_OPTIONS.map((opt) => {
                    const active = sort === opt.value;
                    return (
                      <Link
                        key={opt.value}
                        href={buildHref({ sort: opt.value, page: 1 })}
                        aria-current={active ? "page" : undefined}
                        className={`inline-flex h-9 items-center rounded-xl px-3 text-[13px] font-medium transition-colors duration-150 ${
                          active
                            ? "bg-fill text-ink"
                            : "text-muted hover:bg-chrome hover:text-ink"
                        }`}
                      >
                        {opt.label}
                      </Link>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 overflow-x-auto">
                  <Link
                    href={buildHref({ category: "", page: 1 })}
                    className={`inline-flex h-8 shrink-0 items-center rounded-lg px-2.5 text-[12px] font-medium transition-colors duration-150 ${
                      !category
                        ? "bg-brand/10 text-brand-ink"
                        : "text-muted hover:bg-chrome hover:text-ink"
                    }`}
                  >
                    Semua
                  </Link>
                  {categories.map((cat) => {
                    const active = category === cat.slug;
                    return (
                      <Link
                        key={cat.slug}
                        href={buildHref({ category: cat.slug, page: 1 })}
                        className={`inline-flex h-8 shrink-0 items-center rounded-lg px-2.5 text-[12px] font-medium transition-colors duration-150 ${
                          active
                            ? "bg-brand/10 text-brand-ink"
                            : "text-muted hover:bg-chrome hover:text-ink"
                        }`}
                      >
                        {cat.name}
                      </Link>
                    );
                  })}
                </div>
              </div>

              {posts.length === 0 ? (
                <div className="surface-card rounded-2xl px-6 py-12 text-center">
                  <p className="text-[15px] font-medium text-ink">Belum ada postingan</p>
                  <p className="mt-1 text-[13px] text-muted">
                    Belum ada diskusi pada kategori ini. Mulai topik baru sekarang.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {posts.map((post, i) => (
                    <div
                      key={post.id}
                      data-reveal="up"
                      data-delay={String(Math.min(i, 4) * 0.05)}
                    >
                      <ForumPostCard post={post} />
                    </div>
                  ))}
                </div>
              )}

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                buildHref={(n) => buildHref({ page: n })}
                label="Halaman forum"
              />
            </section>

            <ForumRightRail communities={communities} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
