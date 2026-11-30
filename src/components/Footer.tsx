import Link from "next/link";

const LINKS = [
  { href: "/beranda", label: "Beranda" },
  { href: "/beranda#kategori", label: "Kategori" },
  { href: "/beranda#tentang", label: "Tentang" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-white/20 bg-brand px-4 py-8 pb-4 text-white lg:px-[120px] dark:border-line dark:bg-chrome dark:text-ink">
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="flex-1">
          {/* Logo tidak diolah next/image, jadi img biasa yang dipakai. Versi putih dipakai karena footer biru di light mode dan gelap di dark mode. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo-dark.svg" alt="Wiki UMK" className="block h-11 w-auto" />
          <p className="mt-2 text-[13px] text-white/80 dark:text-muted">
            Platform informasi akademik mahasiswa Universitas Muria Kudus
          </p>
          <p className="mt-8 text-[12px] text-white/80 dark:text-muted">2026 Wiki UMK</p>
        </div>

        <nav className="flex flex-col gap-3 text-[13px] lg:w-[360px]">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="w-fit transition-opacity hover:opacity-70"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
