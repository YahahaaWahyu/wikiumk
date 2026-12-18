// Lapisan data artikel di atas Prisma. Halaman server memanggil fungsi baca;
// route handler API memakai validasi, slug, dan penjaga admin di berkas ini.
import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./prisma";
import { auth } from "./auth";
import { parseArticleInput, type ArticleInput } from "./article-input";
import { PER_PAGE, type ArticleDetail, type ArticleSummary, type Category, type Pagination } from "./data";

// Validasi dipindah ke article-input.ts supaya bisa diuji tanpa memuat
// Prisma dan auth; ekspor ulang supaya route tetap memakai berkas ini.
export { parseArticleInput, type ArticleInput };

// Bentuk minimal baris artikel yang dibaca dari database, lengkap dengan
// relasi kategori dan penulis. Dipakai pemetaan ke bentuk API (openapi.yaml).
interface ArticleRow {
  slug: string;
  title: string;
  summary: string;
  content: string;
  readCount: number;
  createdAt: Date;
  updatedAt: Date;
  category: { slug: string; name: string };
  author: { name: string };
}

const articleInclude = {
  category: { select: { slug: true, name: true } },
  author: { select: { name: true } },
} as const;

export function toSummary(row: ArticleRow): ArticleSummary {
  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    category: row.category,
    author: row.author,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toDetail(row: ArticleRow): ArticleDetail {
  return {
    ...toSummary(row),
    content: row.content,
    readCount: row.readCount,
    updatedAt: row.updatedAt.toISOString(),
  };
}

// Amplop error bersama semua endpoint aplikasi dibagikan di api.ts supaya
// profil dan forum tidak mengimpor berkas artikel.
import { prismaErrorCode } from "./api";
export { apiError } from "./api";

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("categories", "articles");

  const rows = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });
  return rows.map((c) => ({ slug: c.slug, name: c.name, articleCount: c._count.articles }));
}

async function searchArticlesCached(
  term: string,
  category: string,
  page: number,
  perPage: number,
) {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");

  const where = {
    ...(category ? { category: { slug: category } } : {}),
    ...(term
      ? {
          OR: [
            { title: { contains: term, mode: "insensitive" as const } },
            { summary: { contains: term, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const total = await prisma.article.count({ where });
  const totalPages = Math.ceil(total / perPage);
  const currentPage = Math.min(Math.max(page, 1), Math.max(totalPages, 1));
  const rows = await prisma.article.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: perPage,
    skip: (currentPage - 1) * perPage,
    include: articleInclude,
  });

  return {
    data: rows.map(toSummary),
    pagination: {
      page: currentPage,
      perPage,
      total,
      totalPages,
    } satisfies Pagination,
  };
}

export async function searchArticles(
  q?: string,
  category?: string,
  page = 1,
  perPage = PER_PAGE,
) {
  return searchArticlesCached((q ?? "").trim(), category ?? "", page, perPage);
}

async function getCachedArticle(slug: string): Promise<ArticleDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles", `article-${slug}`);

  const row = await prisma.article.findUnique({ where: { slug }, include: articleInclude });
  return row ? toDetail(row) : null;
}

// cache supaya halaman dan generateMetadata dalam satu permintaan hanya
// memanggil lapisan cache satu kali.
export const findArticle = cache(async (slug: string): Promise<ArticleDetail | null> => {
  return getCachedArticle(slug);
});

export type ArticleCardSummary = ArticleSummary & {
  readCount: number;
  updatedAt: string;
};

// Versi ringan tanpa kolom `content` untuk beranda dan daftar jelajah.
export async function listArticleSummaries(): Promise<ArticleCardSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");

  const rows = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      slug: true,
      title: true,
      summary: true,
      readCount: true,
      createdAt: true,
      updatedAt: true,
      category: { select: { slug: true, name: true } },
      author: { select: { name: true } },
    },
  });
  return rows.map((row) => ({
    slug: row.slug,
    title: row.title,
    summary: row.summary,
    category: row.category,
    author: row.author,
    createdAt: row.createdAt.toISOString(),
    readCount: row.readCount,
    updatedAt: row.updatedAt.toISOString(),
  }));
}

// Seluruh artikel untuk halaman publik yang menyaring dan memaginasi di klien.
// Shortcut: mengambil semua baris sekaligus; aman untuk arsip kampus kecil,
// ganti ke kueri berpaginasi bila jumlah artikel melebihi beberapa ratus.
export async function listAllArticles(): Promise<ArticleDetail[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");

  const rows = await prisma.article.findMany({
    orderBy: { createdAt: "desc" },
    include: articleInclude,
  });
  return rows.map(toDetail);
}

// Naikkan hitungan baca. GET sengaja tidak menambah supaya responsnya bisa
// di-cache, sesuai kontrak openapi.yaml.
export async function incrementReadCount(slug: string): Promise<number | null> {
  try {
    const row = await prisma.article.update({
      where: { slug },
      data: { readCount: { increment: 1 } },
      select: { readCount: true },
    });
    return row.readCount;
  } catch (error) {
    if (prismaErrorCode(error) !== "P2025") throw error;
    return null;
  }
}

export async function categoryExists(slug: string): Promise<boolean> {
  const row = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
  return row !== null;
}

// Slug dibuat dari judul; angka belakang menjamin unik bila judul sama.
// Shortcut: slug lama tidak pernah diubah saat artikel diubah (UI sudah
// menyebut "tidak bisa diubah"), jadi kolom `slug` jadi stabil untuk link.
export async function uniqueSlug(title: string): Promise<string> {
  const base =
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 80) || "artikel";
  let slug = base;
  for (let n = 2; await prisma.article.findUnique({ where: { slug }, select: { id: true } }); n++) {
    slug = `${base}-${n}`;
  }
  return slug;
}

export async function createArticle(input: ArticleInput, authorId: string): Promise<ArticleDetail> {
  const category = await prisma.category.findUniqueOrThrow({ where: { slug: input.category } });
  // Cek slug lalu insert bisa kalah race dengan tulisan bersamaan, jadi
  // bentrok kolom unik diulang sekali dengan slug segar.
  let slug = await uniqueSlug(input.title);
  for (let attempt = 0; ; attempt++) {
    try {
      const row = await prisma.article.create({
        data: {
          slug,
          title: input.title,
          summary: input.summary,
          content: input.content,
          authorId,
          categoryId: category.id,
        },
        include: articleInclude,
      });
      return toDetail(row);
    } catch (error) {
      if (attempt >= 1 || prismaErrorCode(error) !== "P2002") throw error;
      slug = await uniqueSlug(input.title);
    }
  }
}

// Mengembalikan null bila artikel tidak ada, supaya pemanggil bisa membalas 404.
export async function updateArticle(
  slug: string,
  input: ArticleInput,
): Promise<ArticleDetail | null> {
  const category = await prisma.category.findUniqueOrThrow({ where: { slug: input.category } });
  try {
    const row = await prisma.article.update({
      where: { slug },
      data: {
        title: input.title,
        summary: input.summary,
        content: input.content,
        categoryId: category.id,
      },
      include: articleInclude,
    });
    return toDetail(row);
  } catch (error) {
    if (prismaErrorCode(error) !== "P2025") throw error;
    return null;
  }
}

export async function deleteArticle(slug: string): Promise<boolean> {
  const { count } = await prisma.article.deleteMany({ where: { slug } });
  return count > 0;
}

// Penjaga operasi tulis. Layout admin hanya menutup halaman, jadi endpoint API
// wajib memeriksa sesi dan role sendiri.
export async function requireAdmin(
  headers: Headers,
): Promise<{ ok: true; userId: string } | { ok: false; status: 401 | 403; message: string }> {
  const session = await auth.api.getSession({ headers });
  if (!session) return { ok: false, status: 401, message: "Belum login" };
  if (session.user.role !== "ADMIN") {
    return { ok: false, status: 403, message: "Hanya admin yang boleh mengubah artikel" };
  }
  return { ok: true, userId: session.user.id };
}
