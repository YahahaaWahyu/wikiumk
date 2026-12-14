import type { Metadata } from "next";
import NotFoundPage from "@/components/NotFoundPage";

export const metadata: Metadata = {
  title: "Komunitas Tidak Ditemukan",
  description: "Ruang komunitas f/ yang dituju belum tersedia di Forum PojokUMK.",
};

export default function CommunityNotFound() {
  return (
    <NotFoundPage
      eyebrow="Komunitas f/ tidak tersedia"
      message="Komunitas tidak ditemukan"
      description="Alamat komunitas f/ yang Anda buka belum dibuat atau salah eja. Jelajahi daftar komunitas aktif lewat tautan di bawah."
    />
  );
}
