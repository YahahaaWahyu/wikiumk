// Tipe bersama tampilan forum dan utilitas gayanya. Sumber data kini ada di
// src/lib/forum.ts dan tabel forum Prisma, jadi data contoh tidak lagi disimpan
// di berkas ini.

export type ForumSort = "latest" | "top" | "discussed";

export type ForumCategory = {
  slug: string;
  name: string;
  postCount: number;
};

export type ForumCommunity = {
  slug: string;
  name: string;
  description: string;
  rules: string[];
  memberCount: number;
  postCount: number;
  joined: boolean;
};

export type ForumPost = {
  id: string;
  title: string;
  content: string;
  authorName: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  communitySlug: string;
  communityName: string;
  score: number;
  userVote: 1 | -1 | 0;
  commentCount: number;
  createdAt: string;
};

export type ForumComment = {
  id: string;
  postId: string;
  parentId: string | null;
  content: string;
  authorName: string | null;
  createdAt: string;
};

export const FORUM_RULES = [
  "Tulis pendapat dan tanggapan dengan bahasa yang sopan serta saling menghormati.",
  "Pilih komunitas f/ dan kategori topik yang sesuai dengan isi diskusi.",
  "Dilarang menyebarkan data pribadi mahasiswa, dosen, atau staf kampus tanpa izin.",
  "Pastikan panjang judul maksimal 200 karakter, isi 10000 karakter, dan komentar 2000 karakter.",
  "Patuhi arahan pengelola forum demi menjaga ruang diskusi kampus tetap sehat.",
];

export function forumCategoryTextClass(slug?: string | null) {
  if (slug === "diskusi" || slug === "tanya-jawab") return "text-brand-ink";
  if (slug === "aspirasi" || slug === "berbagi") return "text-warm";
  return "text-muted";
}
