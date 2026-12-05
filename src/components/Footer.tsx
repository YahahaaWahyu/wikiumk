import Link from "next/link";
import { BrandMark } from "@/components/BrandMark";

const PRIMARY_LINKS = [
  { href: "/", label: "Beranda Utama" },
  { href: "/beranda", label: "Jelajah Artikel" },
  { href: "/tentang", label: "Tentang Wiki" },
  { href: "/docs", label: "Dokumentasi API" },
];

const CATEGORY_LINKS = [
  { href: "/beranda?category=akademik", label: "Akademik" },
  { href: "/beranda?category=organisasi", label: "Organisasi" },
  { href: "/beranda?category=lainnya", label: "Lainnya" },
];

const ACCOUNT_LINKS = [
  { href: "/login", label: "Masuk Akun" },
  { href: "/register", label: "Daftar Akun" },
  { href: "/admin", label: "Panel Admin" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-surface/85 px-4 pt-14 pb-8 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1380px]">
        <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-ink transition-opacity hover:opacity-80"
            >
              <BrandMark className="h-7 w-7 text-ink" />
              <span className="text-[18px] font-semibold tracking-[-0.02em]">Wiki UMK</span>
            </Link>
            <p className="mt-4 max-w-[36ch] font-serif text-[22px] leading-[1.3] tracking-[-0.02em] text-ink sm:text-[26px]">
              Arsip pengetahuan akademik dan informasi kegiatan mahasiswa Universitas Muria Kudus.
            </p>
            <p className="mt-4 max-w-[44ch] text-[14px] leading-relaxed text-muted">
              Dirancang agar pengumuman fakultas, jadwal ujian, beasiswa, dan agenda organisasi mudah ditemukan dalam hitungan detik.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7 md:justify-items-end">
            <nav aria-label="Tautan platform" className="flex flex-col gap-1">
              <p className="mb-1 text-[12px] font-medium text-muted">Platform</p>
              {PRIMARY_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="inline-flex min-h-[36px] w-fit items-center text-[14px] text-ink transition-[transform,color] duration-150 hover:translate-x-0.5 hover:text-brand-ink"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <nav aria-label="Tautan kategori" className="flex flex-col gap-1">
              <p className="mb-1 text-[12px] font-medium text-muted">Kategori</p>
              {CATEGORY_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="inline-flex min-h-[36px] w-fit items-center text-[14px] text-ink transition-[transform,color] duration-150 hover:translate-x-0.5 hover:text-brand-ink"
                >
                  {l.label}
                </Link>
              ))}
            </nav>

            <nav aria-label="Tautan akun" className="flex flex-col gap-1">
              <p className="mb-1 text-[12px] font-medium text-muted">Akses</p>
              {ACCOUNT_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  prefetch={l.href === "/admin" ? false : undefined}
                  className="inline-flex min-h-[36px] w-fit items-center text-[14px] text-ink transition-[transform,color] duration-150 hover:translate-x-0.5 hover:text-brand-ink"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-line pt-6 text-[13px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>2026 Wiki UMK, Universitas Muria Kudus</p>
          <p className="font-mono text-[12px]">Portal Pengetahuan Akademik · Kudus</p>
        </div>
      </div>
    </footer>
  );
}
