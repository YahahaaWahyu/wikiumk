import { prisma } from "@/lib/prisma";

// Bentuk objek mengikuti public/openapi.yaml v0.4.0.
// Sumber kebenaran artikel dan kategori ada di database; berkas ini hanya
// menerjemahkan baris Prisma ke bentuk yang dipakai komponen.

export type Role = "STUDENT" | "ADMIN";

export interface CategoryRef {
  slug: string;
  name: string;
}

export interface Category extends CategoryRef {
  articleCount: number;
}

export interface Author {
  name: string;
}

export interface ArticleSummary {
  slug: string;
  title: string;
  summary: string;
  category: CategoryRef;
  author: Author;
  createdAt: string;
}

export interface ArticleDetail extends ArticleSummary {
  content: string;
  readCount: number;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

// K-4 jumlah artikel per halaman tetap 10, jadi kontrol halaman tidak dibuat.
export const PER_PAGE = 10;

interface ArticleRow {
  slug: string;
  title: string;
  summary: string;
  content: string;
  readCount: number;
  createdAt: Date;
  updatedAt: Date;
  category: CategoryRef;
  author: Author;
}

const iso = (d: Date) => d.toISOString();

const toSummary = (a: ArticleRow): ArticleSummary => ({
  slug: a.slug,
  title: a.title,
  summary: a.summary,
  category: { slug: a.category.slug, name: a.category.name },
  author: { name: a.author.name },
  createdAt: iso(a.createdAt),
});

const toDetail = (a: ArticleRow): ArticleDetail => ({
  ...toSummary(a),
  content: a.content,
  readCount: a.readCount,
  updatedAt: iso(a.updatedAt),
});

const withRelasi = { category: true, author: true } as const;

export async function getCategories(): Promise<Category[]> {
  const rows = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { articles: true } } },
  });
  return rows.map((c) => ({
    slug: c.slug,
    name: c.name,
    articleCount: c._count.articles,
  }));
}

export async function searchArticles(q?: string, category?: string, page = 1) {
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
  const totalPages = Math.ceil(total / PER_PAGE);
  const currentPage = Math.min(Math.max(page, 1), Math.max(totalPages, 1));

  const rows = await prisma.article.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PER_PAGE,
    take: PER_PAGE,
    include: withRelasi,
  });

  return {
    data: rows.map(toSummary),
    pagination: {
      page: currentPage,
      perPage: PER_PAGE,
      total,
      totalPages,
    } satisfies Pagination,
  };
}

export async function findArticle(slug: string): Promise<ArticleDetail | null> {
  const row = await prisma.article.findUnique({ where: { slug }, include: withRelasi });
  return row ? toDetail(row) : null;
}

// Dipakai generateStaticParams, hanya daftar slug tanpa mengambil isi artikel.
export async function getSlugs(): Promise<string[]> {
  const rows = await prisma.article.findMany({
    select: { slug: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r) => r.slug);
}
