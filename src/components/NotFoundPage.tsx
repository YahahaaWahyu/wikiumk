"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, RotateCcw } from "lucide-react";
import ErrorIllustration from "@/components/ErrorIllustration";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

const QUICK_ROUTES = [
  {
    href: "/beranda",
    label: "Jelajah Arsip",
    meta: "Panduan dan pengumuman kampus",
  },
  {
    href: "/forum",
    label: "Forum Mahasiswa",
    meta: "Diskusi anonim lintas topik",
  },
  {
    href: "/f",
    label: "Komunitas f/",
    meta: "Direktori ruang diskusi",
  },
];

export default function NotFoundPage({
  code = "404",
  eyebrow,
  message,
  description = "Tautan mungkin sudah berpindah, dihapus, atau belum tersedia. Pilih salah satu jalur utama di bawah untuk melanjutkan.",
  onRetry,
}: {
  code?: string;
  eyebrow?: string;
  message: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-between">
        <section className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-10 lg:py-20">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              {eyebrow && (
                <p
                  data-reveal="fade"
                  data-intro
                  className="mb-4 font-mono text-[12px] tracking-[0.06em] uppercase text-brand-ink"
                >
                  {eyebrow}
                </p>
              )}
              <div data-reveal="up" data-intro>
                <ErrorIllustration code={code} />
              </div>
            </div>

            <div className="lg:col-span-6 lg:border-l lg:border-line lg:pl-12">
              <h1
                data-split="lines"
                data-intro
                className="font-serif text-[32px] leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px]"
              >
                {message}
              </h1>
              <p
                data-reveal="up"
                data-intro
                data-delay="0.06"
                className="mt-4 max-w-[46ch] text-[15px] leading-[1.65] text-muted sm:text-[16px]"
              >
                {description}
              </p>

              <div
                data-reveal="up"
                data-intro
                data-delay="0.1"
                className="mt-8 flex flex-wrap items-center gap-3"
              >
                {onRetry ? (
                  <button
                    type="button"
                    onClick={onRetry}
                    data-fill
                    className="btn-fill inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white"
                  >
                    <span className="btn-fill-bg" aria-hidden="true" />
                    <RotateCcw size={16} strokeWidth={1.6} aria-hidden="true" />
                    <span>Coba lagi</span>
                  </button>
                ) : (
                  <Link
                    href="/"
                    data-fill
                    className="btn-fill inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white"
                  >
                    <span className="btn-fill-bg" aria-hidden="true" />
                    <ArrowLeft size={16} strokeWidth={1.6} aria-hidden="true" />
                    <span>Beranda Utama</span>
                  </Link>
                )}

                <Link
                  href="/beranda"
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-surface px-5 text-[14px] font-medium text-ink transition-colors duration-150 hover:border-line-strong hover:bg-fill"
                >
                  Jelajah Artikel
                </Link>
              </div>
            </div>
          </div>

          <nav
            aria-label="Jalur pemulihan cepat"
            data-reveal="up"
            data-intro
            data-delay="0.14"
            className="mt-14 grid grid-cols-1 divide-y divide-line border-y border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:mt-20"
          >
            {QUICK_ROUTES.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center justify-between gap-4 py-5 transition-colors duration-150 hover:bg-chrome/50 sm:px-6 sm:first:pl-0 sm:last:pr-0"
              >
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-ink transition-colors duration-150 group-hover:text-brand-ink">
                    {item.label}
                  </p>
                  <p className="mt-1 truncate text-[13px] text-muted">{item.meta}</p>
                </div>
                <ArrowUpRight
                  size={16}
                  strokeWidth={1.6}
                  aria-hidden="true"
                  className="shrink-0 text-muted transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
                />
              </Link>
            ))}
          </nav>
        </section>
      </main>
      <Footer />
    </>
  );
}
