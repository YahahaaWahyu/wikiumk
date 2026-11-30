import Link from "next/link";

const LINKS = [
  { href: "/beranda", label: "Beranda" },
  { href: "/beranda#kategori", label: "Kategori" },
  { href: "/beranda#tentang", label: "Tentang" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-line bg-chrome px-4 py-[34px] pb-[17px] lg:px-[120px]">
      <div className="flex flex-col gap-8 lg:flex-row">
        <div className="flex-1">
          {/* Logo SVG tidak diolah next/image, jadi img biasa yang dipakai. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo-light.svg" alt="Wiki UMK" className="block h-11 w-auto dark:hidden" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo-dark.svg" alt="" aria-hidden className="hidden h-11 w-auto dark:block" />
          <p className="mt-[9px] text-[13px] text-muted">
            Platform informasi akademik mahasiswa Universitas Muria Kudus.
          </p>
          <p className="mt-[33px] text-[11px] text-muted">2026 Wiki UMK</p>
        </div>

        <nav className="flex flex-col gap-[13px] text-[13px] lg:w-[360px]">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="w-fit">
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
