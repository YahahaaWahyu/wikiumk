import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
  description: "Halaman yang dituju tidak tersedia atau telah dipindahkan di Wiki UMK.",
};

export default function NotFound() {
  return <NotFoundPage message="Halaman tidak ditemukan" />;
}
