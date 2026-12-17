import Link from "next/link";
import { MessageSquare } from "lucide-react";
import ForumShareButton from "@/components/forum/ForumShareButton";
import ForumVoteControl from "@/components/forum/ForumVoteControl";
import { formatDate } from "@/lib/data";
import { forumCategoryTextClass, type ForumPost } from "@/lib/forum-data";

export default function ForumPostCard({ post }: { post: ForumPost }) {
  return (
    <article className="surface-card rounded-2xl p-4 transition-[border-color,box-shadow] duration-150 hover:border-line-strong hover:shadow-xs sm:p-5">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px]">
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
        <span className="font-mono tabular-nums text-muted">
          {formatDate(post.createdAt)}
        </span>
      </div>

      <h2 className="mt-2 text-[17px] font-medium leading-[1.35] tracking-[-0.015em] text-ink sm:text-[18px]">
        <Link
          href={`/forum/${post.id}`}
          className="transition-colors duration-150 hover:text-brand-ink"
        >
          {post.title}
        </Link>
      </h2>

      <p className="mt-2 line-clamp-3 text-[14px] leading-[1.6] text-muted">
        {post.content}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <ForumVoteControl
          postId={post.id}
          initialScore={post.score}
          initialVote={post.userVote}
        />

        <Link
          href={`/forum/${post.id}#komentar`}
          aria-label={`${post.commentCount} komentar`}
          className="inline-flex h-8 items-center gap-1.5 rounded-full bg-chrome px-3 text-[12px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
        >
          <MessageSquare size={15} strokeWidth={1.6} aria-hidden="true" />
          <span className="font-mono tabular-nums">{post.commentCount}</span>
        </Link>

        <ForumShareButton postId={post.id} title={post.title} />
      </div>
    </article>
  );
}
