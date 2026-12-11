import type { Metadata } from "next";
import AuthPanel from "@/components/AuthPanel";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Daftar Akun",
  description: "Buat akun baru di PojokUMK Universitas Muria Kudus.",
};

export default function Register() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <AuthPanel mode="register" />
      </main>
      <Footer />
    </>
  );
}
