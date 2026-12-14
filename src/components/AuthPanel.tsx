"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import Field, { inputClass } from "@/components/Field";
import { site } from "@/data/site";
import { authClient } from "@/lib/auth-client";

export default function AuthPanel({ mode }: { mode: "login" | "register" }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);

    if (isLogin) {
      const email = String(data.get("email") ?? "");
      const password = String(data.get("password") ?? "");

      setPending(true);
      const { data: hasil, error } = await authClient.signIn.email({ email, password });
      setPending(false);

      if (error) {
        setError(error.message ?? "Email atau password salah.");
        return;
      }

      const next = new URLSearchParams(window.location.search).get("next");
      const isAdmin = (hasil?.user as { role?: string } | undefined)?.role === "ADMIN";
      const fallback = isAdmin ? "/admin" : "/beranda";
      const target =
        next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
          ? next
          : fallback;
      router.push(target);
      router.refresh();
      return;
    }

    const name = String(data.get("name") ?? "");
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");
    const confirmPassword = String(data.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setError("Password dan konfirmasi password tidak sama.");
      return;
    }

    setPending(true);
    const { error } = await authClient.signUp.email({ name, email, password });
    setPending(false);
    if (error) {
      setError(error.message ?? "Pendaftaran gagal. Silakan coba lagi.");
      return;
    }
    router.push("/beranda");
    router.refresh();
  }

  return (
    <div className="mx-auto grid w-full max-w-[1160px] flex-1 grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-10">
      {/* Panel visual samping yang membedakan suasana masuk siang dan daftar senja */}
      {isLogin ? (
        <div className="relative hidden min-h-[540px] overflow-hidden rounded-2xl border border-line bg-chrome lg:col-span-6 lg:flex lg:flex-col lg:justify-end">
          <Image
            src={site.canvases[0].src}
            alt={site.canvases[0].alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-right dark:hidden"
          />
          <Image
            src={site.canvases[1].src}
            alt={site.canvases[1].alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="hidden object-cover object-right dark:block"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-paper/95 via-paper/45 to-transparent" />
          <div className="relative z-10 p-8">
            <p className="text-[12px] font-medium text-brand-ink">Portal Terpadu UMK</p>
            <p className="mt-2 max-w-[26ch] font-serif text-[30px] leading-[1.15] tracking-[-0.02em] text-ink">
              Masuk untuk memantau kegiatan dan mengelola informasi kampus.
            </p>
          </div>
        </div>
      ) : (
        <div
          data-reveal="fade"
          data-intro
          className="relative hidden min-h-[540px] overflow-hidden rounded-2xl border border-line bg-[#0d1424] lg:col-span-6 lg:flex lg:flex-col lg:justify-end"
        >
          <Image
            src={site.canvases[1].src}
            alt={site.canvases[1].alt}
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover object-[38%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090d16]/95 via-[#090d16]/50 to-transparent" />
          <div className="relative z-10 p-8">
            <p className="text-[12px] font-medium text-blue-200">Komunitas Akademik UMK</p>
            <p className="mt-2 max-w-[26ch] font-serif text-[30px] leading-[1.15] tracking-[-0.02em] text-white">
              Buat akun mahasiswa untuk mengakses informasi akademik lebih dekat.
            </p>
          </div>
        </div>
      )}

      {/* Kartu formulir Apple HIG */}
      <div className="flex justify-center lg:col-span-6">
        <div
          data-reveal="up"
          data-intro
          data-delay="0.06"
          className="surface-card w-full max-w-[440px] rounded-2xl p-6 sm:p-8"
        >
          <p className="text-[12px] font-medium text-brand-ink">
            {isLogin ? "Autentikasi Akun" : "Pendaftaran Baru"}
          </p>
          <h1 className="mt-2 font-serif text-[30px] leading-[1.1] tracking-[-0.02em] text-ink">
            {isLogin ? "Masuk ke PojokUMK" : "Daftar Akun"}
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            {isLogin
              ? "Gunakan alamat email dan kata sandi yang sudah terdaftar."
              : "Lengkapi data diri berikut untuk membuat akun mahasiswa."}
          </p>

          <form method="post" className="mt-7 space-y-5" onSubmit={onSubmit}>
            {!isLogin && (
              <Field
                htmlFor="name"
                label="Nama lengkap"
                counter={
                  <span className="font-mono text-[12px] tabular-nums text-muted">
                    maks 100
                  </span>
                }
              >
                <input
                  id="name"
                  name="name"
                  aria-label="Nama lengkap"
                  autoComplete="name"
                  required
                  maxLength={100}
                  placeholder="Nama lengkap"
                  className={inputClass}
                />
              </Field>
            )}

            <Field htmlFor="email" label="Email">
              <input
                id="email"
                name="email"
                type="email"
                aria-label="Email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="nama@std.umk.ac.id"
                className={inputClass}
              />
            </Field>

            <Field
              htmlFor="password"
              label="Password"
              counter={
                !isLogin ? (
                  <span className="font-mono text-[12px] tabular-nums text-muted">
                    8 sampai 72 karakter
                  </span>
                ) : undefined
              }
            >
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  aria-label="Password"
                  type={showPass ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  minLength={isLogin ? undefined : 8}
                  maxLength={isLogin ? undefined : 72}
                  placeholder="Masukkan password"
                  className={`${inputClass} pr-11`}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
                >
                  {showPass ? (
                    <EyeOff size={16} strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <Eye size={16} strokeWidth={1.6} aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>

            {!isLogin && (
              <Field htmlFor="confirmPassword" label="Ulangi password">
                <div className="relative">
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    aria-label="Ulangi password"
                    type={showConfirm ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    placeholder="Ketik ulang password"
                    className={`${inputClass} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? "Sembunyikan konfirmasi" : "Tampilkan konfirmasi"}
                    className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
                  >
                    {showConfirm ? (
                      <EyeOff size={16} strokeWidth={1.6} aria-hidden="true" />
                    ) : (
                      <Eye size={16} strokeWidth={1.6} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </Field>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-700 dark:text-red-300"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              data-fill
              className="btn-fill inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white disabled:opacity-50"
            >
              <span className="btn-fill-bg" aria-hidden="true" />
              <span>
                {pending
                  ? isLogin
                    ? "Memproses..."
                    : "Mendaftar..."
                  : isLogin
                    ? "Masuk"
                    : "Daftar"}
              </span>
              <ArrowRight size={16} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </form>

          <p className="mt-6 border-t border-line pt-5 text-center text-[14px] text-muted">
            {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
            <Link
              href={isLogin ? "/register" : "/login"}
              className="inline-flex min-h-[36px] items-center rounded-lg px-2 font-medium text-brand-ink transition-colors duration-150 hover:bg-fill hover:underline"
            >
              {isLogin ? "Daftar sekarang" : "Masuk"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
