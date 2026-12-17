import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CategoryManager from "@/components/CategoryManager";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { getCategories } from "@/lib/articles";

export const metadata: Metadata = {
  title: "Kelola Kategori",
  description: "Tambah, ubah nama, dan hapus kategori wiki di PojokUMK.",
};

// Daftar kategori dibaca langsung dari database supaya selalu terbaru.
export const instant = false;

export default async function AdminKategori() {
  const categories = await getCategories();

  return (
    <>
      <Navbar variant="admin" />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-[860px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
          <Link
            href="/admin"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl px-2 text-[13px] font-medium text-muted transition-colors hover:bg-fill hover:text-ink"
          >
            <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
            <span>Kembali ke Kelola Artikel</span>
          </Link>

          <header className="mt-3 border-b border-line pb-6">
            <p className="text-[13px] font-medium text-brand-ink">Ruang Pengelola</p>
            <h1
              data-split="lines"
              data-intro
              className="mt-2 font-serif text-[32px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[40px]"
            >
              Kelola Kategori
            </h1>
            <p className="mt-2 font-mono text-[13px] tabular-nums text-muted">
              {categories.length} kategori tercatat di direktori
            </p>
          </header>

          <div className="mt-6" data-reveal="up" data-intro>
            <CategoryManager categories={categories} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
