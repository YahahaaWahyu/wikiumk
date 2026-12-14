import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ProfileClient from "@/components/ProfileClient";

export const metadata: Metadata = {
  title: "Profil Pengguna",
  description:
    "Kelola nama tampilan, kata sandi, dan sesi aktif akun PojokUMK.",
  robots: { index: false, follow: false },
};

export default function ProfilPage() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <ProfileClient />
      </main>
      <Footer />
    </>
  );
}
