"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ArrowUpRight, FileText, LogOut, Menu, Moon, Sun, User, X } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { BrandMark } from "@/components/BrandMark";
import ThemeToggle, { useTheme } from "@/components/ThemeToggle";
import { Tooltip } from "@/components/ui/Tooltip";
import { ease, prefersReducedMotion, scrollToTarget } from "@/engine";
import { authClient } from "@/lib/auth-client";

const GUEST_LINKS = [
  { href: "/beranda", label: "Jelajah" },
  { href: "/forum", label: "Forum" },
  { href: "/tentang", label: "Tentang" },
  ...(process.env.NODE_ENV === "development" ? [{ href: "/docs", label: "API" }] : []),
];

const ADMIN_LINKS = [
  { href: "/beranda", label: "Jelajah" },
  { href: "/forum", label: "Forum" },
  { href: "/admin", label: "Kelola Artikel" },
  { href: "/admin/kategori", label: "Kelola Kategori" },
  { href: "/admin/artikel/baru", label: "Tulis Baru" },
];

export default function Navbar({
  variant = "guest",
  floating = false,
}: {
  variant?: "guest" | "admin";
  floating?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busyRef = useRef(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const profileButtonRef = useRef<HTMLButtonElement>(null);
  const prevOpenRef = useRef(open);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const { dark, toggle: toggleTheme } = useTheme();
  const links = variant === "admin" ? ADMIN_LINKS : GUEST_LINKS;
  const isAdmin = !!session && (session.user as { role?: string }).role === "ADMIN";

  function isActivePath(href: string) {
    if (href === "/admin") return pathname === "/admin";
    if (href === "/forum") {
      return (
        pathname === "/forum" ||
        pathname.startsWith("/forum/") ||
        pathname === "/f" ||
        pathname.startsWith("/f/")
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  function handleLinkClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    const [path, hash] = href.split("#");
    if (path !== pathname) return;
    e.preventDefault();
    if (hash) {
      scrollToTarget(`#${hash}`);
    } else {
      scrollToTarget(0);
    }
    history.replaceState(
      null,
      "",
      location.pathname + location.search + (hash ? `#${hash}` : ""),
    );
  }

  async function handleSignOut() {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await authClient.signOut();
      setOpen(false);
      router.push("/login");
      router.refresh();
    } catch {
      busyRef.current = false;
      setError("Gagal keluar, periksa koneksi");
      setOpen(false);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const sheet = drawerRef.current;
    if (!sheet) return;
    const rows = sheet.querySelectorAll<HTMLElement>("[data-nav-item]");
    const reduced = prefersReducedMotion();

    if (prevOpenRef.current === open) {
      gsap.set(sheet, {
        autoAlpha: 0,
        y: -8,
        clipPath: "inset(0% 0% 100% 0% round 16px)",
        pointerEvents: "none",
      });
      return;
    }
    prevOpenRef.current = open;

    if (reduced) {
      gsap.set(sheet, {
        autoAlpha: open ? 1 : 0,
        y: 0,
        clipPath: "inset(0% 0% 0% 0% round 16px)",
        pointerEvents: open ? "auto" : "none",
      });
      gsap.set(rows, { autoAlpha: open ? 1 : 0, y: 0 });
      return;
    }

    if (open) {
      const tl = gsap.timeline();
      tl.to(sheet, {
        autoAlpha: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0% round 16px)",
        pointerEvents: "auto",
        duration: 0.38,
        ease: ease.out,
        overwrite: true,
      }).fromTo(
        rows,
        { autoAlpha: 0, y: -6 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.3,
          stagger: 0.035,
          ease: ease.out,
          overwrite: true,
        },
        0.06,
      );
      return () => {
        tl.kill();
      };
    }

    const closeTween = gsap.to(sheet, {
      autoAlpha: 0,
      y: -8,
      clipPath: "inset(0% 0% 100% 0% round 16px)",
      pointerEvents: "none",
      duration: 0.26,
      ease: ease.soft,
      overwrite: true,
    });
    return () => {
      closeTween.kill();
    };
  }, [open]);

  useEffect(() => {
    if (!profileOpen) return;
    const onDown = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
        profileButtonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [profileOpen]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (!el.closest?.("[data-navbar-root]")) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
      if (e.key === "Tab" && drawerRef.current) {
        const focusables = drawerRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const mq = window.matchMedia("(min-width: 768px)");
    const onMq = () => {
      if (mq.matches) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  return (
    <header
      data-navbar-root
      className={
        floating
          ? "fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6 sm:pt-4 lg:px-10 pointer-events-none"
          : "sticky top-0 z-50 px-4 pt-3 sm:px-6 lg:px-10 pointer-events-none"
      }
    >
      <div className="pointer-events-auto mx-auto flex h-14 max-w-[1380px] items-center justify-between gap-4 rounded-2xl p-2 glass-chrome">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="group flex shrink-0 items-center rounded-lg px-2 py-1.5 text-ink transition-colors duration-150 hover:bg-fill/80"
          >
            <BrandMark className="h-7 w-auto transition-opacity duration-150 group-hover:opacity-80" />
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
            {links.map((l) => {
              const active = isActivePath(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  onClick={(e) => handleLinkClick(e, l.href)}
                  className={`nav-draw rounded-lg px-3 py-2 text-[14px] transition-[color,background-color] duration-150 hover:bg-fill/75 ${
                    active ? "font-medium text-ink" : "text-muted hover:text-ink"
                  }`}
                >
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {isPending ? (
            <span
              aria-hidden="true"
              className="inline-block h-10 w-10 rounded-full bg-chrome/80"
            />
          ) : session ? (
            <>
              {variant === "admin" ? (
                <span className="inline-flex h-7 items-center rounded-full border border-brand/25 bg-brand/10 px-3 text-[11px] font-medium text-brand-ink">
                  Admin
                </span>
              ) : isAdmin ? (
                <Link
                  href="/admin"
                  className="inline-flex h-7 items-center rounded-full border border-brand/25 bg-brand/10 px-3 text-[11px] font-medium text-brand-ink transition-colors duration-150 hover:bg-brand/15"
                >
                  Admin
                </Link>
              ) : null}

              <div ref={profileMenuRef} className="relative flex items-center">
                <Tooltip content={session.user.name} side="bottom" disabled={profileOpen}>
                  <button
                    ref={profileButtonRef}
                    type="button"
                    onClick={() => setProfileOpen((v) => !v)}
                    aria-expanded={profileOpen}
                    aria-haspopup="menu"
                    aria-label="Menu akun"
                    className={`flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/20 ${
                      profileOpen || isActivePath("/profil")
                        ? "border-ink/40"
                        : "border-line-strong/80 hover:border-ink/40"
                    }`}
                  >
                    <Avatar
                      src={session.user.image}
                      alt={session.user.name}
                      className="h-full w-full rounded-full"
                    />
                  </button>
                </Tooltip>

                {profileOpen && (
                  <div
                    role="menu"
                    aria-label="Menu akun"
                    className="panel-rise absolute right-0 top-full mt-5 w-52 rounded-2xl border border-line bg-surface p-2 shadow-[var(--glass-shadow)]"
                  >
                    <div className="mb-1 border-b border-line px-3 py-2">
                      <p className="truncate text-[13px] font-medium text-ink">
                        {session.user.name}
                      </p>
                      <p className="truncate text-[12px] text-muted">
                        {session.user.email}
                      </p>
                    </div>

                    <Link
                      href="/profil"
                      role="menuitem"
                      onClick={() => setProfileOpen(false)}
                      className={`flex h-9 w-full items-center gap-2 rounded-lg px-3 text-[13px] font-medium transition-colors duration-150 ${
                        isActivePath("/profil")
                          ? "bg-fill text-ink"
                          : "text-ink hover:bg-fill/80"
                      }`}
                    >
                      <User size={15} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
                      <span>Profil</span>
                    </Link>

                    {isAdmin && variant !== "admin" && (
                      <Link
                        href="/admin"
                        role="menuitem"
                        onClick={() => setProfileOpen(false)}
                        className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill/80"
                      >
                        <FileText size={15} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
                        <span>Kelola Artikel</span>
                      </Link>
                    )}

                    {dark !== null && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          void toggleTheme();
                        }}
                        className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill/80"
                      >
                        {dark ? (
                          <Sun size={15} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
                        ) : (
                          <Moon size={15} strokeWidth={1.5} className="shrink-0 text-muted" aria-hidden="true" />
                        )}
                        <span>{dark ? "Mode Terang" : "Mode Gelap"}</span>
                      </button>
                    )}

                    <div className="my-1 border-t border-line" />

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileOpen(false);
                        void handleSignOut();
                      }}
                      disabled={busy}
                      className="flex h-9 w-full items-center gap-2 rounded-lg px-3 text-left text-[13px] font-medium text-red-600 transition-colors duration-150 hover:bg-red-500/10 disabled:opacity-40 dark:text-red-400"
                    >
                      <LogOut size={15} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
                      <span>{busy ? "Keluar..." : "Keluar"}</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : variant === "admin" ? (
            <>
              <span className="inline-flex h-7 items-center rounded-full border border-brand/25 bg-brand/10 px-3 text-[11px] font-medium text-brand-ink">
                Admin
              </span>
              <ThemeToggle />
            </>
          ) : (
            <>
              <Link
                href="/login"
                data-fill
                className="btn-fill inline-flex h-9 items-center justify-center rounded-lg bg-brand px-4 text-[13px] font-medium text-white"
              >
                <span className="btn-fill-bg" aria-hidden="true" />
                Masuk
              </Link>
              <ThemeToggle />
            </>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav-sheet"
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            onClick={() => {
              setOpen((o) => !o);
              setError(null);
            }}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface/80 text-ink transition-[background-color,border-color,transform] duration-150 hover:border-line-strong hover:bg-fill active:scale-[0.97]"
          >
            <span className="relative flex h-[18px] w-[18px] items-center justify-center" aria-hidden="true">
              <Menu
                size={18}
                strokeWidth={1.6}
                className={`absolute transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? "scale-75 rotate-45 opacity-0" : "scale-100 rotate-0 opacity-100"
                }`}
              />
              <X
                size={18}
                strokeWidth={1.6}
                className={`absolute transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  open ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-45 opacity-0"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-nav-sheet"
        ref={drawerRef}
        inert={!open || undefined}
        aria-hidden={!open}
        onTouchStart={(e) => {
          const t = e.touches[0];
          if (t) e.currentTarget.dataset.swipeY = String(t.clientY);
        }}
        onTouchMove={(e) => {
          const start = Number(e.currentTarget.dataset.swipeY);
          const t = e.touches[0];
          if (!Number.isFinite(start) || !t) return;
          const dy = Math.min(0, t.clientY - start);
          if (dy < -4) {
            gsap.set(e.currentTarget, { y: dy });
          }
        }}
        onTouchEnd={(e) => {
          const start = Number(e.currentTarget.dataset.swipeY);
          delete e.currentTarget.dataset.swipeY;
          const t = e.changedTouches[0];
          const dy = t && Number.isFinite(start) ? t.clientY - start : 0;
          if (dy < -44) {
            setOpen(false);
          } else {
            gsap.to(e.currentTarget, { y: 0, duration: 0.24, ease: "power2.out", clearProps: "transform" });
          }
        }}
        className="invisible pointer-events-none absolute inset-x-4 top-full mx-auto mt-2 max-w-[1380px] rounded-2xl border border-line bg-surface p-2 opacity-0 shadow-[var(--glass-shadow)] sm:inset-x-6 md:hidden"
      >
        <nav aria-label="Navigasi seluler" className="flex flex-col gap-1">
          {links.map((l) => {
            const active = isActivePath(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                data-nav-item
                data-touch-item="row"
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[44px] items-center justify-between rounded-lg px-4 text-[15px] transition-colors duration-150 ${
                  active ? "bg-fill font-medium text-ink" : "text-muted hover:bg-chrome hover:text-ink"
                }`}
                onClick={(e) => {
                  handleLinkClick(e, l.href);
                  setOpen(false);
                  if (e.detail === 0) menuButtonRef.current?.focus();
                }}
              >
                <span>{l.label}</span>
                <ArrowUpRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
              </Link>
            );
          })}

          {isAdmin && variant !== "admin" && (
            <Link
              href="/admin"
              data-nav-item
              data-touch-item="row"
              onClick={() => setOpen(false)}
              className="flex min-h-[44px] items-center justify-between rounded-lg px-4 text-[15px] text-ink hover:bg-chrome"
            >
              <span>Kelola Artikel</span>
              <ArrowUpRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </Link>
          )}

          {session && (
            <Link
              href="/profil"
              data-nav-item
              data-touch-item="row"
              aria-current={isActivePath("/profil") ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`flex min-h-[44px] items-center justify-between rounded-lg px-4 text-[15px] transition-colors duration-150 ${
                isActivePath("/profil") ? "bg-fill font-medium text-ink" : "text-ink hover:bg-chrome"
              }`}
            >
              <span>Profil</span>
              <ArrowUpRight size={16} strokeWidth={1.5} className="text-muted" aria-hidden="true" />
            </Link>
          )}

          <div data-nav-item className="my-2 border-t border-line" />

          {session ? (
            <div data-nav-item className="flex items-center justify-between gap-3 px-2 py-1">
              <Link
                href="/profil"
                onClick={() => setOpen(false)}
                className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 text-[13px] font-medium text-ink hover:bg-chrome"
              >
                <Avatar
                  src={session.user.image}
                  alt={session.user.name}
                  className="h-6 w-6 rounded-full"
                />
                <span className="truncate">{session.user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                disabled={busy}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-red-500/25 bg-surface px-4 text-[13px] font-medium text-red-600 transition-colors duration-150 hover:bg-red-500/10 disabled:opacity-40 dark:text-red-400"
              >
                Keluar
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              data-nav-item
              data-fill
              onClick={() => setOpen(false)}
              className="btn-fill flex min-h-[44px] items-center justify-center rounded-lg bg-brand px-4 text-[15px] font-medium text-white"
            >
              <span className="btn-fill-bg" aria-hidden="true" />
              Masuk
            </Link>
          )}
        </nav>
      </div>

      {error && (
        <div
          role="alert"
          className="pointer-events-auto mx-auto mt-2 max-w-[1380px] rounded-xl border border-red-500/30 bg-surface px-4 py-2 text-[13px] text-red-600 shadow-lg dark:text-red-400"
        >
          {error}
        </div>
      )}
    </header>
  );
}
