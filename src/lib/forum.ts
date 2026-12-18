// Lapisan data forum di atas Prisma. Bentuk keluaran mengikuti tipe di
// forum-data.ts supaya halaman server cukup mengganti sumber data.
// Nama penulis hanya ikut respons bila penulis tidak memilih anonim.
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./prisma";
import { prismaErrorCode } from "./api";
import type { ForumPostInput, ForumCommunityInput } from "./forum-input";
import type { ForumCategory, ForumComment, ForumCommunity, ForumPost, ForumSort } from "./forum-data";

// Bentuk minimal baris postingan hasil include, dipakai pemetaan ke tipe tampilan.
interface ForumPostRow {
  id: string;
  title: string;
  content: string;
  isAnonymous: boolean;
  score: number;
  createdAt: Date;
  community: { slug: string; name: string };
  category: { slug: string; name: string } | null;
  author: { name: string };
  _count: { comments: number };
}

interface ForumCommunityRow {
  slug: string;
  name: string;
  description: string;
  rules: string[];
  _count: { posts: number; members: number };
  members: { id: string }[];
}

const postInclude = {
  community: { select: { slug: true, name: true } },
  category: { select: { slug: true, name: true } },
  author: { select: { name: true } },
  _count: { select: { comments: true } },
} as const;

// Klausa keanggotaan selalu ikut agar field `joined` terisi tanpa query kedua.
// Tanpa userId pemakainya kosong, jadi `joined` selalu false.
const communityInclude = (userId?: string) =>
  ({
    _count: { select: { posts: true, members: true } },
    members: { where: { userId: userId ?? "" }, select: { id: true } },
  }) as const;

function toForumPost(row: ForumPostRow, userVote: 1 | -1 | 0): ForumPost {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    authorName: row.isAnonymous ? null : row.author.name,
    categorySlug: row.category?.slug ?? null,
    categoryName: row.category?.name ?? null,
    communitySlug: row.community.slug,
    communityName: row.community.name,
    score: row.score,
    userVote,
    commentCount: row._count.comments,
    createdAt: row.createdAt.toISOString(),
  };
}

function toForumCommunity(row: ForumCommunityRow): ForumCommunity {
  return {
    slug: row.slug,
    name: row.name,
    description: row.description,
    rules: row.rules,
    memberCount: row._count.members,
    postCount: row._count.posts,
    joined: row.members.length > 0,
  };
}

// Peta suara pengguna untuk sekumpulan postingan dalam satu query.
async function userVotes(
  userId: string | undefined,
  postIds: string[],
): Promise<Map<string, 1 | -1>> {
  if (!userId || postIds.length === 0) return new Map();
  const rows = await prisma.forumPostVote.findMany({
    where: { userId, postId: { in: postIds } },
    select: { postId: true, value: true },
  });
  return new Map(rows.map((v) => [v.postId, v.value as 1 | -1]));
}

export async function listForumCategories(): Promise<ForumCategory[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("forum-categories", "forum-posts");

  const rows = await prisma.forumCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  return rows.map((c) => ({ slug: c.slug, name: c.name, postCount: c._count.posts }));
}

async function listForumCommunitiesPublic(): Promise<ForumCommunity[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("forum-communities", "forum-posts");

  const rows = await prisma.forumCommunity.findMany({
    orderBy: { name: "asc" },
    include: communityInclude(),
  });
  return rows.map(toForumCommunity);
}

export async function listForumCommunities(userId?: string): Promise<ForumCommunity[]> {
  const communities = await listForumCommunitiesPublic();
  if (!userId || communities.length === 0) return communities;

  const memberships = await prisma.forumCommunityMember.findMany({
    where: { userId },
    select: { community: { select: { slug: true } } },
  });
  const joinedSlugs = new Set(memberships.map((m) => m.community.slug));
  return communities.map((c) => (joinedSlugs.has(c.slug) ? { ...c, joined: true } : c));
}

async function getForumCommunityPublic(slug: string): Promise<ForumCommunity | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("forum-communities", "forum-posts", `forum-community-${slug}`);

  const row = await prisma.forumCommunity.findUnique({
    where: { slug },
    include: communityInclude(),
  });
  return row ? toForumCommunity(row) : null;
}

export async function getForumCommunity(
  slug: string,
  userId?: string,
): Promise<ForumCommunity | null> {
  const community = await getForumCommunityPublic(slug);
  if (!community) return null;
  if (!userId) return community;

  const member = await prisma.forumCommunityMember.findFirst({
    where: { userId, community: { slug } },
    select: { id: true },
  });
  return member ? { ...community, joined: true } : community;
}

async function listForumPostsPublic(
  category: string,
  community: string,
  sort: ForumSort,
  page: number,
  perPage: number,
) {
  "use cache";
  cacheLife("minutes");
  cacheTag("forum-posts");

  const where = {
    ...(category ? { category: { slug: category } } : {}),
    ...(community ? { community: { slug: community } } : {}),
  };

  const total = await prisma.forumPost.count({ where });
  const totalPages = Math.ceil(total / perPage);
  const currentPage = Math.min(Math.max(page, 1), Math.max(totalPages, 1));

  const orderBy =
    sort === "top"
      ? [{ score: "desc" as const }, { createdAt: "desc" as const }]
      : sort === "discussed"
        ? [{ comments: { _count: "desc" as const } }, { createdAt: "desc" as const }]
        : [{ createdAt: "desc" as const }];

  const rows = await prisma.forumPost.findMany({
    where,
    orderBy,
    take: perPage,
    skip: (currentPage - 1) * perPage,
    include: postInclude,
  });

  return {
    data: rows.map((r) => toForumPost(r, 0)),
    pagination: { page: currentPage, perPage, total, totalPages },
  };
}

export async function listForumPosts({
  category = "",
  community = "",
  sort = "latest",
  page = 1,
  perPage = 10,
  userId,
}: {
  category?: string;
  community?: string;
  sort?: ForumSort;
  page?: number;
  perPage?: number;
  userId?: string;
} = {}) {
  const result = await listForumPostsPublic(category, community, sort, page, perPage);
  if (!userId || result.data.length === 0) return result;

  const votes = await userVotes(
    userId,
    result.data.map((r) => r.id),
  );
  return {
    data: result.data.map((p) => ({ ...p, userVote: votes.get(p.id) ?? (0 as const) })),
    pagination: result.pagination,
  };
}

async function getForumPostPublic(id: string): Promise<ForumPost | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("forum-posts", `forum-post-${id}`);

  const row = await prisma.forumPost.findUnique({ where: { id }, include: postInclude });
  return row ? toForumPost(row, 0) : null;
}

export async function getForumPost(id: string, userId?: string): Promise<ForumPost | null> {
  const post = await getForumPostPublic(id);
  if (!post) return null;
  if (!userId) return post;

  const votes = await userVotes(userId, [id]);
  return { ...post, userVote: votes.get(id) ?? (0 as const) };
}

export async function listForumComments(postId: string): Promise<ForumComment[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(`forum-comments-${postId}`, "forum-posts");

  const rows = await prisma.forumComment.findMany({
    where: { postId },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  return rows.map((c) => ({
    id: c.id,
    postId: c.postId,
    parentId: c.parentId,
    content: c.content,
    authorName: c.isAnonymous ? null : c.author.name,
    createdAt: c.createdAt.toISOString(),
  }));
}

export async function createForumPost(
  input: ForumPostInput,
  authorId: string,
): Promise<{ ok: true; post: ForumPost } | { ok: false; reason: "community" | "category" }> {
  const community = await prisma.forumCommunity.findUnique({
    where: { slug: input.community },
    select: { id: true },
  });
  if (!community) return { ok: false, reason: "community" };

  let categoryId: string | null = null;
  if (input.category) {
    const category = await prisma.forumCategory.findUnique({
      where: { slug: input.category },
      select: { id: true },
    });
    if (!category) return { ok: false, reason: "category" };
    categoryId = category.id;
  }

  const row = await prisma.forumPost.create({
    data: {
      title: input.title,
      content: input.content,
      authorId,
      communityId: community.id,
      categoryId,
      isAnonymous: input.isAnonymous,
    },
    include: postInclude,
  });
  return { ok: true, post: toForumPost(row, 0) };
}

// Mengembalikan null bila postingan atau komentar induknya tidak ada atau
// induknya berasal dari postingan lain, sehingga pemanggil cukup membalas 404.
export async function createForumComment(
  postId: string,
  parentId: string | null,
  content: string,
  authorId: string,
  isAnonymous: boolean,
): Promise<ForumComment | null> {
  const post = await prisma.forumPost.findUnique({ where: { id: postId }, select: { id: true } });
  if (!post) return null;
  if (parentId) {
    const parent = await prisma.forumComment.findUnique({
      where: { id: parentId },
      select: { postId: true },
    });
    if (!parent || parent.postId !== postId) return null;
  }

  const row = await prisma.forumComment.create({
    data: { postId, parentId, content, authorId, isAnonymous },
    include: { author: { select: { name: true } } },
  });
  return {
    id: row.id,
    postId: row.postId,
    parentId: row.parentId,
    content: row.content,
    authorName: row.isAnonymous ? null : row.author.name,
    createdAt: row.createdAt.toISOString(),
  };
}

const keyLocks = new Map<string, Promise<void>>();

// Antrekan mutasi berpasangan (post/komunitas + user) di memori Node agar
// permintaan serentak tidak memboroskan koneksi pool database untuk menunggu kunci.
async function withKeyLock<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = keyLocks.get(key) ?? Promise.resolve();
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const chained = prev.then(() => gate);
  keyLocks.set(key, chained);
  try {
    await prev;
    return await fn();
  } finally {
    release();
    if (keyLocks.get(key) === chained) keyLocks.delete(key);
  }
}

// Nilai 0 berarti membatalkan suara sehingga baris vote dihapus.
export async function voteForumPost(
  postId: string,
  userId: string,
  value: 1 | -1 | 0,
): Promise<{ score: number; userVote: 1 | -1 | 0 } | null> {
  return withKeyLock(`vote:${postId}:${userId}`, () =>
    prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ score: number; prev: number | null }[]>`
        SELECT p.score, v.value AS prev
        FROM "forum_post" p
        LEFT JOIN "forum_post_vote" v ON v."postId" = p.id AND v."userId" = ${userId}
        WHERE p.id = ${postId}
      `;
      const row = rows[0];
      if (!row) return null;

      const previous = row.prev ?? 0;
      const delta = value - previous;

      if (value === 0) {
        if (row.prev !== null) {
          await tx.forumPostVote.deleteMany({ where: { postId, userId } });
        }
      } else if (row.prev !== null) {
        if (delta !== 0) {
          await tx.forumPostVote.update({
            where: { postId_userId: { postId, userId } },
            data: { value },
          });
        }
      } else {
        await tx.$executeRaw`
          INSERT INTO "forum_post_vote" (id, "postId", "userId", value)
          VALUES (gen_random_uuid(), ${postId}, ${userId}, ${value})
          ON CONFLICT ("postId", "userId") DO UPDATE SET value = EXCLUDED.value
        `;
      }

      if (delta === 0) return { score: row.score, userVote: value };

      const updated = await tx.forumPost.update({
        where: { id: postId },
        data: { score: { increment: delta } },
        select: { score: true },
      });
      return { score: updated.score, userVote: value };
    }),
  );
}

export async function createForumCommunity(
  input: ForumCommunityInput,
  userId: string,
): Promise<{ ok: true; community: ForumCommunity } | { ok: false; reason: "conflict" }> {
  try {
    const row = await prisma.forumCommunity.create({
      data: { ...input, members: { create: { userId } } },
      include: communityInclude(userId),
    });
    return { ok: true, community: toForumCommunity(row) };
  } catch (error) {
    if (prismaErrorCode(error) !== "P2002") throw error;
    return { ok: false, reason: "conflict" };
  }
}

// Bergabung atau keluar dari komunitas secara terurut per pengguna.
export async function toggleForumMembership(
  slug: string,
  userId: string,
): Promise<{ joined: boolean; memberCount: number } | null> {
  return withKeyLock(`join:${slug}:${userId}`, async () => {
    const community = await prisma.forumCommunity.findUnique({
      where: { slug },
      include: communityInclude(userId),
    });
    if (!community) return null;

    const joined = community.members.length > 0;
    if (joined) {
      await prisma.forumCommunityMember.deleteMany({
        where: { communityId: community.id, userId },
      });
    } else {
      try {
        await prisma.forumCommunityMember.create({ data: { communityId: community.id, userId } });
      } catch (error) {
        if (prismaErrorCode(error) !== "P2002") throw error;
      }
    }

    const memberCount = await prisma.forumCommunityMember.count({
      where: { communityId: community.id },
    });
    return { joined: !joined, memberCount };
  });
}
