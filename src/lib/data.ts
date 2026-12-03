// Bentuk objek mengikuti public/openapi.yaml v0.4.0. Berkas ini hanya berisi
// tipe dan utilitas bersama, data artikel dibaca dari database lewat
// src/lib/articles.ts supaya tidak ada salinan kedua.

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

// K-4, jumlah artikel per halaman tetap 10 sehingga kontrol halaman tidak dibuat.
export const PER_PAGE = 10;

export function categoryChipClass(slug: string) {
  if (slug === "akademik") return "bg-brand text-white";
  if (slug === "organisasi") return "bg-[#48cb8f] text-zinc-900";
  return "bg-chrome text-muted";
}

// Satu format tanggal untuk seluruh situs, 12 Jan 2026. Dihitung dari UTC
// supaya tanggal tengah malam tidak bergeser ke hari sebelumnya.
export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
