import type { Metadata } from "next";
import DocsViewer from "@/components/DocsViewer";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Dokumentasi API",
  description:
    "Spesifikasi OpenAPI 3.1 untuk endpoint autentikasi, kategori, dan artikel Wiki UMK.",
};

export default function DocsPage() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <DocsViewer />
      </main>
      <Footer />
    </>
  );
}
