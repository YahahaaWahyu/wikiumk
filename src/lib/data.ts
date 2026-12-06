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

export const PER_PAGE = 10;

export function categoryDotClass(slug: string) {
  if (slug === "akademik") return "bg-brand-ink";
  if (slug === "organisasi") return "bg-warm";
  return "bg-muted";
}

export function categoryChipClass(slug: string) {
  if (slug === "akademik") return "border border-line bg-chrome text-ink";
  if (slug === "organisasi") return "border border-line bg-chrome text-ink";
  return "border border-line bg-chrome text-muted";
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
