"use client";

import { useMemo, useState } from "react";
import { MessageSquareReply, MinusSquare, PlusSquare } from "lucide-react";
import CommentForm from "@/components/forum/CommentForm";
import { formatDate } from "@/lib/data";
import type { ForumComment } from "@/lib/forum-data";

function CommentNode({
  comment,
  childrenMap,
  postId,
  depth,
  activeReplyId,
  onToggleReply,
  onAdded,
}: {
  comment: ForumComment;
  childrenMap: Map<string, ForumComment[]>;
  postId: string;
  depth: number;
  activeReplyId: string | null;
  onToggleReply: (id: string | null) => void;
  onAdded: (comment: ForumComment) => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const replies = childrenMap.get(comment.id) ?? [];
  const isReplying = activeReplyId === comment.id;

  return (
    <div className={depth > 0 ? "mt-4" : "border-b border-line py-4 last:border-b-0"}>
      <div className="flex items-center gap-2 text-[12px]">
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Buka cabang komentar" : "Lipat cabang komentar"}
          className="inline-flex h-6 w-6 items-center justify-center rounded text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
        >
          {collapsed ? (
            <PlusSquare size={14} strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <MinusSquare size={14} strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>
        <span className="font-medium text-ink">{comment.authorName ?? "Anonim"}</span>
        <span aria-hidden="true" className="text-muted">
          /
        </span>
        <span className="font-mono tabular-nums text-muted">
          {formatDate(comment.createdAt)}
        </span>
        {collapsed && replies.length > 0 && (
          <span className="font-mono text-[11px] tabular-nums text-muted">
            ({replies.length} balasan terlipat)
          </span>
        )}
      </div>

      {!collapsed && (
        <div className="mt-1.5 flex">
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Lipat cabang komentar"
            className="group flex w-6 shrink-0 justify-center py-1 focus:outline-none"
          >
            <span className="h-full w-px bg-line transition-colors duration-150 group-hover:w-0.5 group-hover:bg-brand-ink" />
          </button>

          <div className="min-w-0 flex-1 pl-2 sm:pl-3">
            <p className="whitespace-pre-line break-words text-[14px] leading-[1.6] text-ink">
              {comment.content}
            </p>

            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleReply(isReplying ? null : comment.id)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
              >
                <MessageSquareReply size={14} strokeWidth={1.6} aria-hidden="true" />
                <span>{isReplying ? "Tutup" : "Balas"}</span>
              </button>
            </div>

            {isReplying && (
              <div className="mt-3">
                <CommentForm
                  postId={postId}
                  parentId={comment.id}
                  placeholder="Tulis balasan Anda..."
                  onDone={() => onToggleReply(null)}
                  onAdded={onAdded}
                />
              </div>
            )}

            {replies.length > 0 && (
              <div className="mt-2">
                {replies.map((child) => (
                  <CommentNode
                    key={child.id}
                    comment={child}
                    childrenMap={childrenMap}
                    postId={postId}
                    depth={depth + 1}
                    activeReplyId={activeReplyId}
                    onToggleReply={onToggleReply}
                    onAdded={onAdded}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function CommentTree({
  postId,
  initialComments,
}: {
  postId: string;
  initialComments: ForumComment[];
}) {
  const [comments, setComments] = useState<ForumComment[]>(initialComments);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);

  const { roots, childrenMap } = useMemo(() => {
    const map = new Map<string, ForumComment[]>();
    const top: ForumComment[] = [];

    const sorted = [...comments].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    for (const c of sorted) {
      if (!c.parentId) {
        top.push(c);
      } else {
        const list = map.get(c.parentId) ?? [];
        list.push(c);
        map.set(c.parentId, list);
      }
    }
    return { roots: top, childrenMap: map };
  }, [comments]);

  function handleAdded(next: ForumComment) {
    setComments((prev) => [next, ...prev]);
  }

  return (
    <section id="komentar" className="mt-8 border-t border-line pt-6">
      <div className="mb-6">
        <h2 className="text-[16px] font-medium text-ink">
          Diskusi ({comments.length})
        </h2>
        <div className="mt-4">
          <CommentForm postId={postId} onAdded={handleAdded} />
        </div>
      </div>

      {roots.length === 0 ? (
        <p className="rounded-2xl border border-line bg-chrome/40 px-5 py-8 text-center text-[14px] text-muted">
          Belum ada tanggapan. Jadilah yang pertama memulai diskusi.
        </p>
      ) : (
        <div className="divide-y divide-line">
          {roots.map((root) => (
            <CommentNode
              key={root.id}
              comment={root}
              childrenMap={childrenMap}
              postId={postId}
              depth={0}
              activeReplyId={activeReplyId}
              onToggleReply={setActiveReplyId}
              onAdded={handleAdded}
            />
          ))}
        </div>
      )}
    </section>
  );
}
