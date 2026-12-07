import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";

export const metadata: Metadata = {
  title: "Artikel Tidak Ditemukan",
  description: "Artikel yang diminta belum tersedia atau sudah dihapus di Wiki UMK.",
};

export default function ArticleNotFound() {
  return <NotFoundPage message="Artikel tidak ditemukan" />;
}
