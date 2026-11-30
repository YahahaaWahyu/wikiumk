// Bentuk objek mengikuti public/openapi.yaml v0.4.0. Query database ada di
// src/lib/articles.ts; berkas ini hanya memegang tipe, konstanta, dan pemformat
// tanggal agar aman diimpor komponen client tanpa ikut membawa Prisma.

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

// K-4: jumlah artikel per halaman tetap 10, jadi kontrol halaman tidak dibuat.
export const PER_PAGE = 10;

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}
