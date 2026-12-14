"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, Eye, EyeOff, Laptop, LogOut, ShieldCheck, User } from "lucide-react";
import { Avatar } from "@/components/Avatar";
import { Tooltip } from "@/components/ui/Tooltip";
import { authClient } from "@/lib/auth-client";
import { formatDate } from "@/lib/data";

type SessionRow = {
  id: string;
  token: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt: string | Date;
};

function formatTimestamp(value: string | Date) {
  return formatDate(value instanceof Date ? value.toISOString() : String(value));
}

function describeAgent(ua?: string | null) {
  if (!ua) return "Perangkat tidak dikenal";
  if (/Mobile|Android|iPhone/i.test(ua)) return "Peramban Seluler";
  if (/Edg\//i.test(ua)) return "Microsoft Edge";
  if (/Chrome\//i.test(ua)) return "Google Chrome";
  if (/Firefox\//i.test(ua)) return "Mozilla Firefox";
  if (/Safari\//i.test(ua)) return "Safari";
  return ua.slice(0, 40);
}

const inputClass =
  "h-11 w-full rounded-xl border border-line-strong bg-surface px-4 text-[15px] text-ink placeholder:text-muted transition-colors duration-150 focus:border-brand focus:outline-none";

export default function ProfileClient() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();

  const [nameDraft, setNameDraft] = useState<string | null>(null);
  const name = nameDraft ?? session?.user.name ?? "";
  const [nameBusy, setNameBusy] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSuccess, setNameSuccess] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [passBusy, setPassBusy] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);

  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [revokingOthers, setRevokingOthers] = useState(false);
  const [signOutBusy, setSignOutBusy] = useState(false);

  async function handleSignOut() {
    if (signOutBusy) return;
    setSignOutBusy(true);
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } finally {
      setSignOutBusy(false);
    }
  }

  async function refreshSessions() {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const res = await fetch("/api/auth/list-sessions", { credentials: "include" });
      if (!res.ok) {
        setSessionsError("Gagal memuat daftar sesi aktif.");
        return;
      }
      const data = await res.json();
      const rows = Array.isArray(data) ? data : Array.isArray(data?.sessions) ? data.sessions : [];
      setSessions(rows as SessionRow[]);
    } catch {
      setSessionsError("Gagal terhubung ke server untuk memuat sesi.");
    } finally {
      setSessionsLoading(false);
    }
  }

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login?next=/profil");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (!session) return;
    let active = true;
    fetch("/api/auth/list-sessions", { credentials: "include" })
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          setSessionsError("Gagal memuat daftar sesi aktif.");
          return;
        }
        const data = await res.json();
        const rows = Array.isArray(data) ? data : Array.isArray(data?.sessions) ? data.sessions : [];
        if (active) setSessions(rows as SessionRow[]);
      })
      .catch(() => {
        if (active) setSessionsError("Gagal terhubung ke server untuk memuat sesi.");
      })
      .finally(() => {
        if (active) setSessionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session]);

  async function handleNameSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNameError(null);
    setNameSuccess(null);
    const trimmed = name.trim();
    if (trimmed.length < 1 || trimmed.length > 100) {
      setNameError("Nama wajib diisi antara 1 hingga 100 karakter.");
      return;
    }

    setNameBusy(true);
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        if (res.status === 404) {
          setNameError("Endpoint ubah nama (/api/profile) belum tersedia di server.");
        } else {
          setNameError(body?.message ?? "Gagal memperbarui nama profil.");
        }
        return;
      }
      setNameDraft(body?.data?.name ?? trimmed);
      setNameSuccess("Nama profil berhasil diperbarui.");
      await refetch();
      router.refresh();
    } catch {
      setNameError("Gagal menghubungi server.");
    } finally {
      setNameBusy(false);
    }
  }

  async function handlePasswordSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);

    if (!currentPassword) {
      setPassError("Kata sandi saat ini wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      setPassError("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError("Konfirmasi kata sandi baru tidak cocok.");
      return;
    }

    setPassBusy(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          revokeOtherSessions,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setPassError(body?.message ?? "Gagal mengubah kata sandi. Periksa kata sandi saat ini.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPassSuccess("Kata sandi berhasil diperbarui.");
      if (revokeOtherSessions) {
        setRevokeOtherSessions(false);
        await refreshSessions();
      }
    } catch {
      setPassError("Gagal menghubungi server.");
    } finally {
      setPassBusy(false);
    }
  }

  async function handleRevokeSession(row: SessionRow) {
    setRevokingId(row.id);
    setSessionsError(null);
    try {
      const res = await fetch("/api/auth/revoke-session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token: row.token }),
      });
      if (!res.ok) {
        setSessionsError("Gagal mengakhiri sesi yang dipilih.");
        return;
      }
      setSessions((prev) => prev.filter((item) => item.id !== row.id));
    } catch {
      setSessionsError("Gagal menghubungi server.");
    } finally {
      setRevokingId(null);
    }
  }

  async function handleRevokeOtherSessions() {
    setRevokingOthers(true);
    setSessionsError(null);
    try {
      const res = await fetch("/api/auth/revoke-other-sessions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) {
        setSessionsError("Gagal mengakhiri sesi lainnya.");
        return;
      }
      await refreshSessions();
    } catch {
      setSessionsError("Gagal menghubungi server.");
    } finally {
      setRevokingOthers(false);
    }
  }

  if (isPending || !session) {
    return (
      <div className="mx-auto w-full max-w-[1160px] px-4 py-12 sm:px-6 lg:px-10">
        <div className="h-5 w-24 rounded bg-chrome" />
        <div className="mt-3 h-10 w-64 rounded-xl bg-chrome" />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-10">
          <div className="surface-card h-64 rounded-2xl bg-chrome/50 lg:col-span-4" />
          <div className="space-y-6 lg:col-span-8">
            <div className="surface-card h-48 rounded-2xl bg-chrome/50" />
            <div className="surface-card h-72 rounded-2xl bg-chrome/50" />
          </div>
        </div>
      </div>
    );
  }

  const user = session.user as typeof session.user & {
    role?: string | null;
    emailVerified?: boolean;
    createdAt?: string | Date;
  };
  const currentToken = session.session.token;
  const currentId = session.session.id;
  const otherSessions = sessions.filter(
    (s) => s.id !== currentId && s.token !== currentToken,
  );
  const trimmedNameLen = name.trim().length;

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
      <header data-intro className="border-b border-line pb-8">
        <p className="font-mono text-[12px] tracking-[0.06em] uppercase text-brand-ink">
          Akun Saya
        </p>
        <h1 className="mt-3 font-serif text-[32px] leading-[1.08] tracking-[-0.025em] text-ink sm:text-[42px]">
          Profil Pengguna
        </h1>
        <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-muted">
          Kelola nama tampilan, kata sandi akun, dan daftar perangkat yang sedang aktif masuk ke PojokUMK.
        </p>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:mt-10 lg:grid-cols-12 lg:gap-10">
        {/* Ringkasan Akun */}
        <aside className="lg:col-span-4">
          <section
            aria-labelledby="profil-ringkasan"
            className="surface-card rounded-2xl p-6 lg:sticky lg:top-24"
          >
            <div className="flex items-center gap-4">
              <Avatar
                src={user.image}
                alt={user.name}
                className="h-16 w-16 rounded-full border border-line"
              />
              <div className="min-w-0">
                <h2
                  id="profil-ringkasan"
                  className="truncate font-serif text-[22px] leading-snug text-ink"
                >
                  {user.name}
                </h2>
                <p className="mt-0.5 truncate text-[13px] text-muted">{user.email}</p>
              </div>
            </div>

            <dl className="mt-6 divide-y divide-line border-t border-line text-[13px]">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-muted">
                  <User size={15} strokeWidth={1.6} aria-hidden="true" />
                  <span>Peran</span>
                </dt>
                <dd className="font-medium text-ink">
                  {user.role === "ADMIN" ? "Pengelola" : "Mahasiswa"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="flex items-center gap-2 text-muted">
                  <ShieldCheck size={15} strokeWidth={1.6} aria-hidden="true" />
                  <span>Status email</span>
                </dt>
                <dd className="font-medium text-ink">
                  {user.emailVerified ? "Terverifikasi" : "Terdaftar"}
                </dd>
              </div>
              {user.createdAt && (
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-muted">Bergabung</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {formatTimestamp(user.createdAt)}
                  </dd>
                </div>
              )}
            </dl>

            <div className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5">
              {user.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="inline-flex h-11 w-full items-center justify-between rounded-xl border border-line bg-chrome/60 px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
                >
                  <span>Kelola Artikel</span>
                  <ArrowUpRight size={16} strokeWidth={1.6} className="text-muted" aria-hidden="true" />
                </Link>
              )}
              <button
                type="button"
                onClick={handleSignOut}
                disabled={signOutBusy}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-red-500/25 bg-surface px-4 text-[14px] font-medium text-red-600 transition-colors duration-150 hover:bg-red-500/10 disabled:opacity-50 dark:text-red-400"
              >
                <LogOut size={15} strokeWidth={1.6} aria-hidden="true" />
                <span>{signOutBusy ? "Keluar..." : "Keluar"}</span>
              </button>
            </div>
          </section>
        </aside>

        {/* Formulir dan Sesi */}
        <div className="space-y-6 lg:col-span-8 lg:space-y-10">
          {/* Ubah Nama */}
          <section
            aria-labelledby="profil-ubah-nama"
            className="surface-card rounded-2xl p-6"
          >
            <h2 id="profil-ubah-nama" className="text-[18px] font-medium text-ink">
              Ubah nama tampilan
            </h2>
            <p className="mt-3 text-[14px] text-muted">
              Nama ini muncul di bilah navigasi dan halaman akun Anda.
            </p>

            <form onSubmit={handleNameSubmit} className="mt-6 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="profile-name" className="text-[13px] font-medium text-ink">
                    Nama lengkap
                  </label>
                  <span className="hidden font-mono text-[12px] tabular-nums text-muted sm:inline">
                    {trimmedNameLen}/100
                  </span>
                </div>
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className={`${inputClass} mt-2`}
                />
                <p className="mt-1 font-mono text-[12px] tabular-nums text-muted sm:hidden">
                  {trimmedNameLen}/100 karakter
                </p>
              </div>

              {nameError && (
                <p
                  role="alert"
                  className="panel-rise rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-600 dark:text-red-400"
                >
                  {nameError}
                </p>
              )}
              {nameSuccess && (
                <p
                  role="status"
                  className="panel-rise rounded-xl border border-line bg-chrome px-4 py-3 text-[13px] text-ink"
                >
                  {nameSuccess}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={nameBusy}
                  data-fill
                  className="btn-fill inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-[14px] font-medium text-white disabled:opacity-50"
                >
                  <span className="btn-fill-bg" aria-hidden="true" />
                  {nameBusy ? "Menyimpan..." : "Simpan nama"}
                </button>
              </div>
            </form>
          </section>

          {/* Ganti Kata Sandi */}
          <section
            aria-labelledby="profil-kata-sandi"
            className="surface-card rounded-2xl p-6"
          >
            <h2 id="profil-kata-sandi" className="text-[18px] font-medium text-ink">
              Kata sandi
            </h2>
            <p className="mt-3 text-[14px] text-muted">
              Gunakan minimal 8 karakter yang belum dipakai di layanan lain.
            </p>

            <form onSubmit={handlePasswordSubmit} className="mt-6 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="current-password"
                    className="text-[13px] font-medium text-ink"
                  >
                    Kata sandi saat ini
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-muted transition-colors duration-150 hover:bg-chrome hover:text-ink"
                  >
                    {showPass ? (
                      <EyeOff size={15} strokeWidth={1.6} aria-hidden="true" />
                    ) : (
                      <Eye size={15} strokeWidth={1.6} aria-hidden="true" />
                    )}
                    <span>{showPass ? "Sembunyikan" : "Tampilkan"}</span>
                  </button>
                </div>
                <input
                  id="current-password"
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={`${inputClass} mt-2`}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="new-password" className="text-[13px] font-medium text-ink">
                    Kata sandi baru
                  </label>
                  <input
                    id="new-password"
                    type={showPass ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className={`${inputClass} mt-2`}
                  />
                </div>
                <div>
                  <label
                    htmlFor="confirm-password"
                    className="text-[13px] font-medium text-ink"
                  >
                    Ulangi kata sandi baru
                  </label>
                  <input
                    id="confirm-password"
                    type={showPass ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`${inputClass} mt-2`}
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-3 text-[14px] text-ink">
                  <input
                    type="checkbox"
                    checked={revokeOtherSessions}
                    onChange={(e) => setRevokeOtherSessions(e.target.checked)}
                    className="h-4 w-4 rounded border-line-strong accent-brand"
                  />
                  <span>Putuskan sesi lain juga?</span>
                </label>
                <p className="pl-7 text-[12px] text-muted">
                  Sesi di perangkat lain akan keluar otomatis setelah kata sandi berubah.
                </p>
              </div>

              {passError && (
                <p
                  role="alert"
                  className="panel-rise rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-600 dark:text-red-400"
                >
                  {passError}
                </p>
              )}
              {passSuccess && (
                <p
                  role="status"
                  className="panel-rise rounded-xl border border-line bg-chrome px-4 py-3 text-[13px] text-ink"
                >
                  {passSuccess}
                </p>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={passBusy}
                  data-fill
                  className="btn-fill inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-[14px] font-medium text-white disabled:opacity-50"
                >
                  <span className="btn-fill-bg" aria-hidden="true" />
                  {passBusy ? "Memperbarui..." : "Perbarui kata sandi"}
                </button>
              </div>
            </form>
          </section>

          {/* Daftar Sesi Aktif */}
          <section
            aria-labelledby="profil-sesi"
            className="surface-card rounded-2xl p-6"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 id="profil-sesi" className="text-[18px] font-medium text-ink">
                  Sesi aktif
                </h2>
                <p className="mt-3 text-[14px] text-muted">
                  Perangkat yang saat ini memiliki akses masuk ke akun Anda.
                </p>
              </div>
              {otherSessions.length > 0 && (
                <button
                  type="button"
                  onClick={handleRevokeOtherSessions}
                  disabled={revokingOthers}
                  aria-label="Akhiri semua sesi lain"
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-line bg-chrome px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill disabled:opacity-50"
                >
                  <LogOut size={15} strokeWidth={1.6} aria-hidden="true" />
                  <span>{revokingOthers ? "Memutus..." : "Akhiri semua sesi lain"}</span>
                </button>
              )}
            </div>

            {sessionsError && (
              <p
                role="alert"
                className="panel-rise mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] text-red-600 dark:text-red-400"
              >
                {sessionsError}
              </p>
            )}

            {sessionsLoading ? (
              <div className="mt-6 space-y-3">
                <div className="h-16 rounded-xl bg-chrome/60" />
                <div className="h-16 rounded-xl bg-chrome/60" />
              </div>
            ) : sessions.length === 0 ? (
              <p className="mt-6 text-[14px] text-muted">Belum ada sesi aktif yang tercatat.</p>
            ) : (
              <>
                {/* Daftar ponsel */}
                <div className="mt-6 space-y-3 md:hidden">
                  {sessions.map((row) => {
                    const isCurrent = row.id === currentId || row.token === currentToken;
                    const label = describeAgent(row.userAgent);
                    return (
                      <div
                        key={row.id}
                        className="rounded-xl border border-line bg-chrome/40 p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 text-[14px] font-medium text-ink">
                              <Laptop size={15} strokeWidth={1.6} aria-hidden="true" />
                              <span className="truncate">{label}</span>
                            </p>
                            <Tooltip content={row.ipAddress} side="top" className="mt-1 block max-w-full">
                              <p className="truncate font-mono text-[12px] tabular-nums text-muted">
                                {row.ipAddress || "IP tidak tercatat"}
                              </p>
                            </Tooltip>
                            <p className="mt-1 font-mono text-[12px] tabular-nums text-muted">
                              {formatTimestamp(row.createdAt)}
                            </p>
                          </div>
                          {isCurrent ? (
                            <span className="inline-flex h-8 shrink-0 items-center rounded-lg border border-line bg-surface px-3 text-[12px] font-medium text-brand-ink">
                              Sesi ini
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleRevokeSession(row)}
                              disabled={revokingId === row.id}
                              aria-label={`Akhiri sesi pada ${label}`}
                              className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill disabled:opacity-50"
                            >
                              {revokingId === row.id ? "..." : "Akhiri"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Tabel desktop */}
                <div className="mt-6 hidden rounded-xl border border-line md:block">
                  <table className="w-full table-fixed border-collapse text-[13px]">
                    <thead>
                      <tr className="border-b border-line bg-chrome/60 text-left text-[12px] text-muted">
                        <th className="w-[32%] rounded-tl-xl px-4 py-3 font-medium">Perangkat</th>
                        <th className="w-[28%] px-4 py-3 font-medium">Alamat IP</th>
                        <th className="w-[22%] px-4 py-3 font-medium">Masuk</th>
                        <th className="w-[18%] rounded-tr-xl px-4 py-3 text-right font-medium">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {sessions.map((row) => {
                        const isCurrent = row.id === currentId || row.token === currentToken;
                        const label = describeAgent(row.userAgent);
                        return (
                          <tr key={row.id}>
                            <td className="px-4 py-3.5 font-medium text-ink">
                              <span className="flex min-w-0 items-center gap-2">
                                <Laptop
                                  size={15}
                                  strokeWidth={1.6}
                                  className="shrink-0 text-muted"
                                  aria-hidden="true"
                                />
                                <span className="truncate">{label}</span>
                              </span>
                            </td>
                            <td className="px-4 py-3.5 font-mono tabular-nums text-muted">
                              <Tooltip content={row.ipAddress} side="top" className="block max-w-full">
                                <span className="block truncate">
                                  {row.ipAddress || "Tidak tercatat"}
                                </span>
                              </Tooltip>
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 font-mono tabular-nums text-muted">
                              {formatTimestamp(row.createdAt)}
                            </td>
                            <td className="whitespace-nowrap px-4 py-3.5 text-right">
                              {isCurrent ? (
                                <span className="inline-flex h-8 items-center rounded-lg border border-line bg-chrome px-3 text-[12px] font-medium text-brand-ink">
                                  Sesi ini
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleRevokeSession(row)}
                                  disabled={revokingId === row.id}
                                  aria-label={`Akhiri sesi pada ${label}`}
                                  className="inline-flex h-9 items-center justify-center rounded-lg border border-line bg-surface px-3 text-[12px] font-medium text-ink transition-colors duration-150 hover:bg-fill disabled:opacity-50"
                                >
                                  {revokingId === row.id ? "..." : "Akhiri"}
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
