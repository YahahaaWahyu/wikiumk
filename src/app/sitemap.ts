import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { listAllArticles } from "@/lib/articles";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const basePaths = [
    "/",
    "/beranda",
    "/tentang",
    ...(process.env.NODE_ENV === "development" ? ["/docs"] : []),
    "/login",
    "/register",
  ];
  let articlePaths: string[] = [];

  try {
    const articles = await listAllArticles();
    articlePaths = articles.map((a) => `/artikel/${a.slug}`);
  } catch {
    articlePaths = [];
  }

  return [...basePaths, ...articlePaths].map((path) => ({
    url: `${site.url}${path}`,
    lastModified: new Date(),
  }));
}
