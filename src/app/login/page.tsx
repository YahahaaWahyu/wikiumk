import type { Metadata } from "next";
import AuthPanel from "@/components/AuthPanel";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun Wiki UMK untuk mengakses informasi akademik dan ruang pengelola.",
};

export default function Login() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <AuthPanel mode="login" />
      </main>
      <Footer />
    </>
  );
}
