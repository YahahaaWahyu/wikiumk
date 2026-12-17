import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageSquare } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import CommentTree from "@/components/forum/CommentTree";
import ForumRightRail from "@/components/forum/ForumRightRail";
import ForumShareButton from "@/components/forum/ForumShareButton";
import ForumVoteControl from "@/components/forum/ForumVoteControl";
import { optionalUserId } from "@/lib/api";
import { formatDate } from "@/lib/data";
import { forumCategoryTextClass } from "@/lib/forum-data";
import { getForumCommunity, getForumPost, listForumComments } from "@/lib/forum";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await getForumPost(id);
  if (!post) return { title: "Diskusi tidak ditemukan" };
  return {
    title: `${post.title} - Forum`,
    description: post.content.slice(0, 150),
  };
}

export default async function ForumDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = await optionalUserId(await headers());
  const post = await getForumPost(id, userId);
  if (!post) notFound();

  const community = await getForumCommunity(post.communitySlug, userId);
  const comments = await listForumComments(post.id);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto w-full max-w-[1160px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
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
              href={`/f/${post.communitySlug}`}
              className="inline-flex h-8 items-center rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              f/{post.communitySlug}
            </Link>
          </nav>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
            <div className="min-w-0">
              <article
                data-reveal="up"
                data-intro
                className="surface-card rounded-2xl p-6 sm:p-8"
              >
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px]">
                  <Link
                    href={`/f/${post.communitySlug}`}
                    className="font-medium text-ink transition-colors duration-150 hover:text-brand-ink"
                  >
                    f/{post.communitySlug}
                  </Link>
                  <span aria-hidden="true" className="text-muted">
                    /
                  </span>
                  <span className="text-muted">{post.authorName ?? "Anonim"}</span>
                  {post.categoryName && (
                    <>
                      <span aria-hidden="true" className="text-muted">
                        /
                      </span>
                      <span className={`font-medium ${forumCategoryTextClass(post.categorySlug)}`}>
                        {post.categoryName}
                      </span>
                    </>
                  )}
                  <span className="font-mono text-[12px] tabular-nums text-muted">
                    {formatDate(post.createdAt)}
                  </span>
                </div>

                <h1
                  data-split="lines"
                  data-intro
                  className="mt-4 font-serif text-[26px] leading-[1.15] tracking-[-0.02em] text-ink sm:text-[34px]"
                >
                  {post.title}
                </h1>

                <div className="mt-5 whitespace-pre-line break-words text-[15px] leading-[1.7] text-ink sm:text-[16px]">
                  {post.content}
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <ForumVoteControl
                    postId={post.id}
                    initialScore={post.score}
                    initialVote={post.userVote}
                  />

                  <a
                    href="#komentar"
                    aria-label={`${comments.length} komentar`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-full bg-chrome px-3 text-[12px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
                  >
                    <MessageSquare size={15} strokeWidth={1.6} aria-hidden="true" />
                    <span className="font-mono tabular-nums">{comments.length}</span>
                  </a>

                  <ForumShareButton postId={post.id} title={post.title} />
                </div>
              </article>

              <CommentTree postId={post.id} initialComments={comments} />
            </div>

            <ForumRightRail community={community} />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
