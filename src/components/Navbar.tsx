"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { authClient } from "@/lib/auth-client";

const GUEST_LINKS = [
  { href: "/beranda", label: "Beranda" },
  { href: "/tentang", label: "Tentang" },
];

const ADMIN_LINKS = [
  { href: "/beranda", label: "Beranda" },
  { href: "/admin", label: "Kelola artikel" },
];

export default function Navbar({ variant = "guest" }: { variant?: "guest" | "admin" }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Ref sinkron menahan klik ganda sebelum render menonaktifkan tombol.
  const busyRef = useRef(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const links = variant === "admin" ? ADMIN_LINKS : GUEST_LINKS;
  // Plugin admin mengirim role di runtime, tapi fieldnya tidak ikut ter-type di klien.
  const isAdmin = !!session && (session.user as { role?: string }).role === "ADMIN";

  // Link ke path yang sama: Next tidak scroll, jadi kita yang scroll.
  function handleLinkClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    const [path, hash] = href.split("#");
    if (path !== pathname) return;
    e.preventDefault();
    if (hash) {
      document.getElementById(hash)?.scrollIntoView();
    } else {
      window.scrollTo({ top: 0 });
    }
    // href selalu menunjuk halaman yang sedang terbuka, jadi query yang sedang
    // aktif ikut dipertahankan supaya saringan tidak hilang dari URL.
    history.replaceState(
      null,
      "",
      location.pathname + location.search + (hash ? `#${hash}` : "")
    );
  }

  async function handleSignOut() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await authClient.signOut();
      router.push("/login");
    } catch {
      busyRef.current = false;
      setError("Gagal keluar, periksa koneksi");
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  // Menu mobile tertutup saat klik di luar header atau saat Escape ditekan,
  // sama seperti popup filter di pita pencarian.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest?.("header")) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 shrink-0 border-b border-white/20 bg-brand text-white backdrop-blur-md dark:border-line dark:bg-paper/85 dark:text-ink">
      <div className="flex h-16 items-center px-4 lg:px-[120px]">
        <Link href="/" className="flex items-center lg:w-[300px] lg:shrink-0">
          {/* Logo tidak diolah next/image, jadi img biasa yang dipakai. Versi putih dipakai karena navbar biru di light mode dan gelap di dark mode. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo/logo-dark.svg" alt="Wiki UMK" className="h-16 w-auto" />
        </Link>

        <nav className="ml-12 hidden items-center gap-12 text-[13px] lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={(e) => handleLinkClick(e, l.href)}
              className="transition-opacity hover:opacity-70"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {variant === "admin" ? (
          <div className="ml-auto hidden items-center gap-3 lg:flex">
            <div className="ml-6 flex items-center gap-3">
              <span className="text-[13px]">Admin</span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              disabled={busy}
              className="h-8 w-16 rounded-lg border border-line bg-chrome text-[13px] text-ink transition-colors hover:bg-fill disabled:opacity-40"
            >
              Keluar
            </button>
            <ThemeToggle variant="navbar" />
          </div>
        ) : (
          <div className="ml-auto hidden items-center gap-3 lg:flex">
            {session ? (
              <>
                <div className="ml-6 flex items-center gap-3">
                  {isAdmin ? (
                    <Link href="/admin" className="text-[13px] transition-opacity hover:opacity-70">
                      {session.user.name}
                    </Link>
                  ) : (
                    <span className="text-[13px]">{session.user.name}</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  disabled={busy}
                  className="h-8 w-16 rounded-lg border border-line bg-chrome text-[13px] text-ink transition-colors hover:bg-fill disabled:opacity-40"
                >
                  Keluar
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="ml-6 flex h-8 w-24 items-center justify-center rounded-lg bg-dark text-[13px] text-paper transition-opacity hover:opacity-90"
              >
                Masuk
              </Link>
            )}
            <ThemeToggle variant="navbar" />
          </div>
        )}

        <div className="ml-auto flex items-center gap-2 lg:hidden">
          <ThemeToggle variant="navbar" />
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={open}
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => {
              setOpen((o) => !o);
              // Pesan galat tidak boleh menimpa panel menu yang terbuka.
              setError(null);
            }}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/30 transition-colors hover:bg-white/10 dark:border-line dark:hover:bg-fill"
          >
            {open ? (
              <X size={18} strokeWidth={1.5} aria-hidden />
            ) : (
              <Menu size={18} strokeWidth={1.5} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-white/30 px-4 py-4 dark:border-line lg:hidden">
          <nav className="flex flex-col gap-4 text-[13px]">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="transition-opacity hover:opacity-70"
                onClick={(e) => {
                  // Menu tertutup mengubah tinggi layout, jadi scroll setelah DOM update.
                  const [path] = l.href.split("#");
                  if (path === pathname) {
                    e.preventDefault();
                    setOpen(false);
                    setTimeout(() => handleLinkClick(e, l.href), 0);
                  } else {
                    handleLinkClick(e, l.href);
                    setOpen(false);
                  }
                }}
              >
                {l.label}
              </Link>
            ))}
            {/* Blok sesi tidak lagi dikecualikan untuk variant admin, karena
                menu mobile /admin jadi satu-satunya jalan keluar di ponsel. */}
            {isAdmin && variant !== "admin" && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="transition-opacity hover:opacity-70"
              >
                Admin
              </Link>
            )}
            {session ? (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={busy}
                className="text-left transition-opacity hover:opacity-70 disabled:opacity-40"
              >
                Keluar
              </button>
            ) : (
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="transition-opacity hover:opacity-70"
              >
                Masuk
              </Link>
            )}
          </nav>
        </div>
      )}

      {/* Posisi absolut di bawah header supaya tidak menggeser baris tombol
          pada lebar layar mana pun. */}
      {error && (
        <span
          role="alert"
          className="absolute right-4 top-full z-50 mt-2 rounded-lg border border-line bg-paper px-3 py-1.5 text-[11px] leading-[13px] text-red-600 shadow-lg lg:right-[120px]"
        >
          {error}
        </span>
      )}
    </header>
  );
}
