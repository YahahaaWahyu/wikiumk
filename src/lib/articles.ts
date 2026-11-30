// Lapisan data artikel di atas Prisma. Halaman server memanggil fungsi baca;
// route handler API memakai validasi, slug, dan penjaga admin di berkas ini.
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { auth } from "./auth";
import { PER_PAGE, type ArticleDetail, type ArticleSummary, type Category, type Pagination } from "./data";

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

// Amplop error bersama semua endpoint artikel (lihat public/openapi.yaml).
export function apiError(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

export async function getCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });
  return rows.map((c) => ({ slug: c.slug, name: c.name, articleCount: c._count.articles }));
}

export async function searchArticles(
  q?: string,
  category?: string,
  page = 1,
  perPage = PER_PAGE,
) {
  const term = (q ?? "").trim();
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

export async function findArticle(slug: string): Promise<ArticleDetail | null> {
  const row = await prisma.article.findUnique({ where: { slug }, include: articleInclude });
  return row ? toDetail(row) : null;
}

// Naikkan hitungan baca. GET sengaja tidak menambah supaya responsnya bisa
// di-cache, sesuai kontrak openapi.yaml.
export async function incrementReadCount(slug: string): Promise<number | null> {
  const existing = await prisma.article.findUnique({ where: { slug }, select: { id: true } });
  if (!existing) return null;
  const row = await prisma.article.update({
    where: { slug },
    data: { readCount: { increment: 1 } },
    select: { readCount: true },
  });
  return row.readCount;
}

export interface ArticleInput {
  title: string;
  category: string;
  summary: string;
  content: string;
}

// Validasi mengikuti skema ArticleInput di openapi.yaml.
export function parseArticleInput(
  body: unknown,
): { ok: true; value: ArticleInput } | { ok: false; message: string } {
  if (typeof body !== "object" || body === null) {
    return { ok: false, message: "Body harus objek JSON" };
  }
  const b = body as Record<string, unknown>;
  const title = typeof b.title === "string" ? b.title.trim() : "";
  const category = typeof b.category === "string" ? b.category.trim() : "";
  const summary = typeof b.summary === "string" ? b.summary : "";
  const content = typeof b.content === "string" ? b.content.trim() : "";

  if (!title) return { ok: false, message: "Judul artikel wajib diisi" };
  if (title.length > 200) return { ok: false, message: "Judul artikel maksimal 200 karakter" };
  if (!category) return { ok: false, message: "Kategori wajib dipilih" };
  if (summary.length > 300) return { ok: false, message: "Ringkasan maksimal 300 karakter" };
  if (!content) return { ok: false, message: "Isi artikel wajib diisi" };
  return { ok: true, value: { title, category, summary, content } };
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
  const slug = await uniqueSlug(input.title);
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
}

// Mengembalikan null bila artikel tidak ada, supaya pemanggil bisa membalas 404.
export async function updateArticle(
  slug: string,
  input: ArticleInput,
): Promise<ArticleDetail | null> {
  const existing = await prisma.article.findUnique({ where: { slug }, select: { id: true } });
  if (!existing) return null;
  const category = await prisma.category.findUniqueOrThrow({ where: { slug: input.category } });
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
}

export async function deleteArticle(slug: string): Promise<boolean> {
  const existing = await prisma.article.findUnique({ where: { slug }, select: { id: true } });
  if (!existing) return false;
  await prisma.article.delete({ where: { slug } });
  return true;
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
