import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Pagination from "@/components/Pagination";
import ForumLeftRail from "@/components/forum/ForumLeftRail";
import ForumPostCard from "@/components/forum/ForumPostCard";
import ForumRightRail from "@/components/forum/ForumRightRail";
import JoinButton from "@/components/forum/JoinButton";
import { optionalUserId } from "@/lib/api";
import { getForumCommunity, listForumCommunities, listForumPosts } from "@/lib/forum";
import type { ForumSort } from "@/lib/forum-data";

export const instant = false;

type Params = { [key: string]: string | string[] | undefined };

const SORT_OPTIONS: { value: ForumSort; label: string }[] = [
  { value: "latest", label: "Terbaru" },
  { value: "top", label: "Populer" },
  { value: "discussed", label: "Ramai" },
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const community = await getForumCommunity(slug);
  if (!community) return { title: "Komunitas tidak ditemukan" };
  return {
    title: `f/${community.slug} - ${community.name}`,
    description: community.description,
  };
}

export default async function CommunityDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Params>;
}) {
  const { slug } = await params;
  const userId = await optionalUserId(await headers());
  const community = await getForumCommunity(slug, userId);
  if (!community) notFound();

  const sp = await searchParams;
  const sortParam = typeof sp.sort === "string" ? sp.sort : "latest";
  const sort: ForumSort =
    sortParam === "top" || sortParam === "discussed" ? sortParam : "latest";
  const page = Math.max(1, Number(typeof sp.page === "string" ? sp.page : "1") || 1);

  const communities = await listForumCommunities(userId);
  const { data: posts, pagination } = await listForumPosts({
    community: community.slug,
    sort,
    page,
    userId,
  });

  const communitySlug = community.slug;

  function buildHref(next: { sort?: ForumSort; page?: number }) {
    const p = new URLSearchParams();
    const nextSort = next.sort ?? sort;
    const nextPage = next.page ?? 1;
    if (nextSort !== "latest") p.set("sort", nextSort);
    if (nextPage > 1) p.set("page", String(nextPage));
    const qs = p.toString();
    return qs ? `/f/${communitySlug}?${qs}` : `/f/${communitySlug}`;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
          >
            <Link
              href="/forum"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Forum</span>
            </Link>
            <span aria-hidden="true">/</span>
            <Link
              href="/f"
              className="inline-flex h-8 items-center rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              Komunitas
            </Link>
          </nav>

          <header
            data-reveal="up"
            data-intro
            className="surface-card mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-6"
          >
            <div>
              <h1 className="font-serif text-[28px] leading-[1.12] tracking-[-0.02em] text-ink sm:text-[34px]">
                f/{community.slug}
              </h1>
              <p className="mt-1 text-[14px] text-muted">
                {community.name}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <JoinButton
                slug={community.slug}
                joinedAwal={community.joined}
                memberCountAwal={community.memberCount}
              />
              <Link
                href={`/forum/baru?komunitas=${encodeURIComponent(community.slug)}`}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover"
              >
                <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
                <span>Buat Postingan</span>
              </Link>
            </div>
          </header>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)_300px] lg:items-start">
            <ForumLeftRail
              communities={communities}
              activePath="/f"
              activeCommunity={community.slug}
            />

            <section aria-label={`Feed komunitas f/${community.slug}`} className="min-w-0 space-y-4">
              <div className="surface-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
                <div className="flex items-center gap-1">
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

                <Link
                  href={`/forum/baru?komunitas=${encodeURIComponent(community.slug)}`}
                  className="text-[13px] font-medium text-brand-ink hover:underline"
                >
                  Tulis tentang {community.name}
                </Link>
              </div>

              {posts.length === 0 ? (
                <div className="surface-card rounded-2xl px-6 py-12 text-center">
                  <p className="text-[15px] font-medium text-ink">
                    Belum ada postingan di f/{community.slug}
                  </p>
                  <p className="mt-1 text-[13px] text-muted">
                    Mulai diskusi pertama untuk komunitas ini.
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
                label={`Halaman komunitas f/${communitySlug}`}
              />
            </section>

            <ForumRightRail community={community} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
