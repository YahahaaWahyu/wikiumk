import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import CommunityForm from "@/components/forum/CommunityForm";

export const metadata: Metadata = {
  title: "Buat Komunitas f/",
  description: "Buat ruang diskusi f/ baru untuk mahasiswa Universitas Muria Kudus.",
};

export default function NewCommunityPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1">
        <div className="mx-auto w-full max-w-[820px] px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link
              href="/f"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 transition-colors duration-150 hover:bg-fill hover:text-ink"
            >
              <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
              <span>Kembali ke Komunitas</span>
            </Link>
          </nav>

          <header className="mt-4 border-b border-line pb-6">
            <h1
              data-split="lines"
              data-intro
              className="font-serif text-[30px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[38px]"
            >
              Buat Komunitas
            </h1>
            <p className="mt-2 max-w-[54ch] text-[15px] text-muted">
              Bentuk komunitas f/ baru untuk mengumpulkan diskusi mahasiswa dalam satu ruang khusus.
            </p>
          </header>

          <div data-reveal="up" data-intro className="mt-8">
            <CommunityForm />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
