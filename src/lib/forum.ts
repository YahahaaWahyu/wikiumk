// Lapisan data forum di atas Prisma. Bentuk keluaran mengikuti tipe di
// forum-data.ts supaya halaman server cukup mengganti sumber data.
// Nama penulis hanya ikut respons bila penulis tidak memilih anonim.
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
  const rows = await prisma.forumCategory.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { posts: true } } },
  });
  return rows.map((c) => ({ slug: c.slug, name: c.name, postCount: c._count.posts }));
}

export async function listForumCommunities(userId?: string): Promise<ForumCommunity[]> {
  const rows = await prisma.forumCommunity.findMany({
    orderBy: { name: "asc" },
    include: communityInclude(userId),
  });
  return rows.map(toForumCommunity);
}

export async function getForumCommunity(
  slug: string,
  userId?: string,
): Promise<ForumCommunity | null> {
  const row = await prisma.forumCommunity.findUnique({
    where: { slug },
    include: communityInclude(userId),
  });
  return row ? toForumCommunity(row) : null;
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

  const votes = await userVotes(
    userId,
    rows.map((r) => r.id),
  );
  return {
    data: rows.map((r) => toForumPost(r, votes.get(r.id) ?? 0)),
    pagination: { page: currentPage, perPage, total, totalPages },
  };
}

export async function getForumPost(id: string, userId?: string): Promise<ForumPost | null> {
  const row = await prisma.forumPost.findUnique({ where: { id }, include: postInclude });
  if (!row) return null;
  const votes = await userVotes(userId, [id]);
  return toForumPost(row, votes.get(id) ?? 0);
}

export async function listForumComments(postId: string): Promise<ForumComment[]> {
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

// Nilai 0 berarti membatalkan suara sehingga baris vote dihapus.
// shortcut: dua tulisan dijalankan tanpa transaksi, aman untuk trafik kampus
// kecil, pindahkan ke $transaction bila skor mulai sering meleset.
export async function voteForumPost(
  postId: string,
  userId: string,
  value: 1 | -1 | 0,
): Promise<{ score: number; userVote: 1 | -1 | 0 } | null> {
  const post = await prisma.forumPost.findUnique({
    where: { id: postId },
    select: { id: true, score: true },
  });
  if (!post) return null;

  const existing = await prisma.forumPostVote.findUnique({
    where: { postId_userId: { postId, userId } },
    select: { value: true },
  });
  const previous = existing?.value ?? 0;
  const delta = value - previous;
  if (delta !== 0) {
    await prisma.forumPost.update({
      where: { id: postId },
      data: { score: { increment: delta } },
    });
  }

  if (value === 0) {
    if (existing) {
      await prisma.forumPostVote.delete({ where: { postId_userId: { postId, userId } } });
    }
  } else if (existing) {
    await prisma.forumPostVote.update({
      where: { postId_userId: { postId, userId } },
      data: { value },
    });
  } else {
    await prisma.forumPostVote.create({ data: { postId, userId, value } });
  }

  return { score: post.score + delta, userVote: value };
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

// Bergabung atau keluar dari komunitas dalam satu pemanggilan.
export async function toggleForumMembership(
  slug: string,
  userId: string,
): Promise<{ joined: boolean; memberCount: number } | null> {
  const community = await prisma.forumCommunity.findUnique({
    where: { slug },
    include: communityInclude(userId),
  });
  if (!community) return null;

  const joined = community.members.length > 0;
  if (joined) {
    const removed = await prisma.forumCommunityMember.deleteMany({
      where: { communityId: community.id, userId },
    });
    return { joined: false, memberCount: Math.max(0, community._count.members - removed.count) };
  }
  try {
    await prisma.forumCommunityMember.create({ data: { communityId: community.id, userId } });
  } catch (error) {
    // Dua permintaan gabung bersamaan bisa kalah race, anggap sudah bergabung.
    if (prismaErrorCode(error) !== "P2002") throw error;
  }
  return { joined: true, memberCount: community._count.members + 1 };
}
