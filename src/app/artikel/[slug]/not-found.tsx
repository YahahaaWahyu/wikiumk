import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";

export const metadata: Metadata = {
  title: "Artikel Tidak Ditemukan",
  description: "Artikel yang diminta belum tersedia atau sudah dihapus di PojokUMK.",
};

export default function ArticleNotFound() {
  return (
    <NotFoundPage
      eyebrow="Arsip tidak tersedia"
      message="Artikel tidak ditemukan"
      description="Artikel yang diminta mungkin telah dipindahkan, diganti alamatnya, atau belum diterbitkan."
    />
  );
}
