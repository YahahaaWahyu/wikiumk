"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Field, { inputClass } from "@/components/Field";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { authClient } from "@/lib/auth-client";

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const email = String(data.get("email") ?? "");
    const password = String(data.get("password") ?? "");

    setPending(true);
    const { data: hasil, error } = await authClient.signIn.email({ email, password });
    setPending(false);
    if (error) {
      setError(error.message ?? "Email atau password salah.");
      return;
    }
    // ?next= dari proxy: hanya izinkan path dalam situs (tolak // dan /\).
    const next = new URLSearchParams(window.location.search).get("next");
    // Plugin admin mengirim role di runtime, tapi fieldnya tidak ikut ter-type di klien.
    const isAdmin = (hasil?.user as { role?: string } | undefined)?.role === "ADMIN";
    const fallback = isAdmin ? "/admin" : "/beranda";
    router.push(
      next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\")
        ? next
        : fallback,
    );
  }

  return (
    <>
      <Navbar />
      <main className="flex flex-1 justify-center px-4 py-24">
        <div className="w-full max-w-[420px] rounded-2xl border border-line bg-paper p-6">
          <h1 className="text-[18px] font-semibold leading-6">Masuk</h1>
          <p className="mt-2 text-[13px] leading-5 text-muted">
            Gunakan akun yang sudah terdaftar
          </p>

          <form className="mt-7" onSubmit={onSubmit}>
            <Field htmlFor="email" label="Email">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="nama@std.umk.ac.id"
                className={inputClass}
              />
            </Field>

            <div className="mt-6">
              <Field htmlFor="password" label="Password">
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  placeholder="********"
                  className={inputClass}
                />
              </Field>
            </div>

            {error && (
              <p className="mt-4 text-[13px] leading-5 text-red-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="mt-7 h-10 w-full rounded-lg bg-dark text-[13px] text-paper transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
            >
              {pending ? "Masuk..." : "Masuk"}
            </button>
          </form>

          <p className="mt-6 text-center text-[13px] leading-5">
            Belum punya akun?{" "}
            <Link href="/register" className="underline-offset-2 hover:underline">
              Daftar
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </>
  );
}
