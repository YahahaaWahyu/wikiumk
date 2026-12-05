import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function NotFoundPage({ message }: { message: string }) {
  return (
    <>
      <Navbar />
      <main
        id="main"
        tabIndex={-1}
        className="flex flex-1 flex-col items-center justify-center px-4 py-20 text-center sm:px-6"
      >
        <div className="surface-card mx-auto w-full max-w-[520px] rounded-3xl p-8 sm:p-12">
          <p className="font-mono text-[20px] font-medium leading-none text-muted sm:text-[24px]">
            404
          </p>
          <h1 className="mt-4 font-serif text-[28px] leading-[1.15] tracking-[-0.02em] text-ink sm:text-[34px]">
            {message}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Tautan mungkin sudah berpindah atau artikel belum tersedia. Kamu dapat kembali ke jendela utama atau mencari arsip lain.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/"
              data-fill
              className="btn-fill inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white"
            >
              <span className="btn-fill-bg" aria-hidden="true" />
              <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
              Beranda Utama
            </Link>
            <Link
              href="/beranda"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-chrome px-5 text-[14px] font-medium text-ink transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:bg-fill"
            >
              <Search size={16} strokeWidth={1.6} aria-hidden="true" />
              Jelajah Artikel
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
