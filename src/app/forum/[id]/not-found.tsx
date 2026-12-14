import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";

export const metadata: Metadata = {
  title: "Diskusi Tidak Ditemukan",
  description: "Utas diskusi yang diminta tidak tersedia di Forum PojokUMK.",
};

export default function ForumPostNotFound() {
  return (
    <NotFoundPage
      eyebrow="Utas tidak tersedia"
      message="Diskusi tidak ditemukan"
      description="Postingan forum ini mungkin sudah dihapus atau alamat tautannya keliru."
    />
  );
}
