"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  FileCode2,
  Lock,
  Play,
  Search,
  X,
} from "lucide-react";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";
type EndpointGroup = "Semua" | "Health" | "Auth" | "Categories" | "Articles";

interface ParamSpec {
  name: string;
  location: "path" | "query";
  type: string;
  required: boolean;
  note: string;
  defaultVal?: string;
}

interface EndpointSpec {
  id: string;
  method: HttpMethod;
  path: string;
  testPath?: string;
  group: Exclude<EndpointGroup, "Semua">;
  summary: string;
  description: string;
  auth: boolean;
  params?: ParamSpec[];
  requestExample?: string;
  responseStatus: string;
  responseExample: string;
  canTryGet?: boolean;
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: "getHealth",
    method: "GET",
    path: "/api/health",
    testPath: "/api/health",
    group: "Health",
    summary: "Cek apakah API hidup",
    description: "Memastikan server API berjalan dan merespons normal.",
    auth: false,
    canTryGet: true,
    responseStatus: "200 OK",
    responseExample: '{\n  "success": true,\n  "data": "ok"\n}',
  },
  {
    id: "register",
    method: "POST",
    path: "/api/auth/sign-up/email",
    group: "Auth",
    summary: "Daftar akun baru",
    description: "Membuat akun pengguna lewat Better Auth dan menyetel cookie sesi otomatis.",
    auth: false,
    requestExample:
      '{\n  "name": "Budi Santoso",\n  "email": "budi@std.umk.ac.id",\n  "password": "rahasia123",\n  "rememberMe": true\n}',
    responseStatus: "200 OK",
    responseExample:
      '{\n  "token": "0f1c2d3e4a5b6c7d",\n  "user": {\n    "id": "usr_0f1c2d3e",\n    "email": "budi@std.umk.ac.id",\n    "name": "Budi Santoso",\n    "emailVerified": false\n  }\n}',
  },
  {
    id: "login",
    method: "POST",
    path: "/api/auth/sign-in/email",
    group: "Auth",
    summary: "Login dan mulai sesi",
    description: "Mengautentikasi email dan password lalu menyetel cookie sesi HttpOnly.",
    auth: false,
    requestExample:
      '{\n  "email": "budi@std.umk.ac.id",\n  "password": "rahasia123",\n  "rememberMe": true\n}',
    responseStatus: "200 OK",
    responseExample:
      '{\n  "redirect": false,\n  "token": "0f1c2d3e4a5b6c7d",\n  "user": {\n    "id": "usr_0f1c2d3e",\n    "email": "budi@std.umk.ac.id",\n    "name": "Budi Santoso"\n  }\n}',
  },
  {
    id: "logout",
    method: "POST",
    path: "/api/auth/sign-out",
    group: "Auth",
    summary: "Keluar dari sesi",
    description: "Menghapus sesi aktif di server dan mengakhiri cookie sesi.",
    auth: true,
    requestExample: '{\n  "disableRedirect": true\n}',
    responseStatus: "200 OK",
    responseExample: '{\n  "success": true\n}',
  },
  {
    id: "getMe",
    method: "GET",
    path: "/api/auth/get-session",
    testPath: "/api/auth/get-session",
    group: "Auth",
    summary: "Ambil sesi pengguna yang sedang login",
    description: "Mengembalikan objek session dan user bila cookie valid, atau null bila belum masuk.",
    auth: true,
    canTryGet: true,
    responseStatus: "200 OK",
    responseExample: 'null',
  },
  {
    id: "getCategories",
    method: "GET",
    path: "/api/categories",
    testPath: "/api/categories",
    group: "Categories",
    summary: "Daftar kategori artikel",
    description: "Menghitung kategori aktif sekaligus jumlah artikel pada masing-masing kategori.",
    auth: false,
    canTryGet: true,
    responseStatus: "200 OK",
    responseExample:
      '{\n  "success": true,\n  "data": [\n    {\n      "slug": "akademik",\n      "name": "Akademik",\n      "articleCount": 12\n    }\n  ]\n}',
  },
  {
    id: "getArticles",
    method: "GET",
    path: "/api/articles",
    testPath: "/api/articles?page=1&perPage=3",
    group: "Articles",
    summary: "Daftar artikel dengan filter dan pencarian",
    description: "Menampilkan ringkasan artikel berpaginasi berdasarkan kategori atau kata kunci.",
    auth: false,
    canTryGet: true,
    params: [
      { name: "category", location: "query", type: "string", required: false, note: "Slug kategori", defaultVal: "akademik" },
      { name: "q", location: "query", type: "string", required: false, note: "Kata kunci pencarian maksimal 100 karakter" },
      { name: "page", location: "query", type: "integer", required: false, note: "Nomor halaman mulai dari 1", defaultVal: "1" },
      { name: "perPage", location: "query", type: "integer", required: false, note: "Jumlah item antara 1 sampai 50", defaultVal: "10" },
    ],
    responseStatus: "200 OK",
    responseExample:
      '{\n  "success": true,\n  "data": [\n    {\n      "slug": "beasiswa-ppm-2026",\n      "title": "Beasiswa PPM 2026 Dibuka",\n      "category": { "slug": "akademik", "name": "Akademik" },\n      "author": { "name": "Admin" }\n    }\n  ],\n  "pagination": { "page": 1, "perPage": 10, "total": 22, "totalPages": 3 }\n}',
  },
  {
    id: "createArticle",
    method: "POST",
    path: "/api/articles",
    group: "Articles",
    summary: "Buat artikel baru khusus admin",
    description: "Menyimpan artikel markdown tersanitasi dengan validasi skema ketat.",
    auth: true,
    requestExample:
      '{\n  "title": "Beasiswa PPM 2026 Dibuka",\n  "category": "akademik",\n  "summary": "Pendaftaran dibuka mulai Januari.",\n  "content": "Pendaftaran dibuka sampai 31 Januari 2026."\n}',
    responseStatus: "201 Created",
    responseExample:
      '{\n  "success": true,\n  "data": {\n    "slug": "beasiswa-ppm-2026",\n    "title": "Beasiswa PPM 2026 Dibuka"\n  }\n}',
  },
  {
    id: "getArticleBySlug",
    method: "GET",
    path: "/api/articles/{slug}",
    testPath: "/api/articles/jadwal-uas-semester-ganjil",
    group: "Articles",
    summary: "Detail artikel berdasarkan slug",
    description: "Mengambil isi lengkap artikel tanpa menaikkan penghitung pembaca agar tetap cacheable.",
    auth: false,
    canTryGet: true,
    params: [
      { name: "slug", location: "path", type: "string", required: true, note: "Slug unik artikel", defaultVal: "jadwal-uas-semester-ganjil" },
    ],
    responseStatus: "200 OK",
    responseExample:
      '{\n  "success": true,\n  "data": {\n    "slug": "jadwal-uas-semester-ganjil",\n    "title": "Jadwal UAS Semester Ganjil",\n    "readCount": 112\n  }\n}',
  },
  {
    id: "updateArticle",
    method: "PUT",
    path: "/api/articles/{slug}",
    group: "Articles",
    summary: "Ubah artikel khusus admin",
    description: "Memperbarui judul, kategori, ringkasan, atau isi artikel sekaligus updatedAt.",
    auth: true,
    params: [
      { name: "slug", location: "path", type: "string", required: true, note: "Slug unik artikel" },
    ],
    requestExample:
      '{\n  "title": "Pembaruan Jadwal UAS",\n  "category": "akademik",\n  "summary": "Perubahan ruang ujian fakultas teknik.",\n  "content": "Silakan cek kartu ujian terbaru di portal."\n}',
    responseStatus: "200 OK",
    responseExample: '{\n  "success": true,\n  "data": { "slug": "jadwal-uas-semester-ganjil" }\n}',
  },
  {
    id: "deleteArticle",
    method: "DELETE",
    path: "/api/articles/{slug}",
    group: "Articles",
    summary: "Hapus artikel khusus admin",
    description: "Menghapus artikel permanen berdasarkan slug.",
    auth: true,
    params: [
      { name: "slug", location: "path", type: "string", required: true, note: "Slug unik artikel" },
    ],
    responseStatus: "200 OK",
    responseExample: '{\n  "success": true,\n  "data": { "message": "Artikel dihapus" }\n}',
  },
  {
    id: "recordArticleRead",
    method: "POST",
    path: "/api/articles/{slug}/read",
    group: "Articles",
    summary: "Catat satu kali baca artikel",
    description: "Menaikkan jumlah readCount secara terpisah dari permintaan GET.",
    auth: false,
    params: [
      { name: "slug", location: "path", type: "string", required: true, note: "Slug unik artikel" },
    ],
    responseStatus: "200 OK",
    responseExample: '{\n  "success": true,\n  "data": { "readCount": 113 }\n}',
  },
];

const GROUPS: EndpointGroup[] = ["Semua", "Health", "Auth", "Categories", "Articles"];

function methodClass(method: HttpMethod) {
  switch (method) {
    case "GET":
      return "border-blue-500/25 bg-blue-600/10 text-blue-700 dark:border-blue-400/30 dark:bg-blue-500/15 dark:text-blue-300";
    case "POST":
      return "border-emerald-600/25 bg-emerald-600/10 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300";
    case "PUT":
      return "border-amber-600/25 bg-amber-600/10 text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300";
    case "DELETE":
      return "border-red-600/25 bg-red-600/10 text-red-700 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-300";
  }
}

export default function DocsViewer() {
  const [group, setGroup] = useState<EndpointGroup>("Semua");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string>("getHealth");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [liveMap, setLiveMap] = useState<
    Record<string, { status: string; body: string; loading?: boolean }>
  >({});

  const term = search.trim().toLowerCase();
  const visible = ENDPOINTS.filter((ep) => {
    if (group !== "Semua" && ep.group !== group) return false;
    if (!term) return true;
    return (
      ep.path.toLowerCase().includes(term) ||
      ep.summary.toLowerCase().includes(term) ||
      ep.method.toLowerCase().includes(term)
    );
  });

  async function tryEndpoint(ep: EndpointSpec) {
    if (!ep.testPath) return;
    setLiveMap((prev) => ({
      ...prev,
      [ep.id]: { status: "Memuat...", body: "", loading: true },
    }));
    try {
      const res = await fetch(ep.testPath, { cache: "no-store" });
      const text = await res.text();
      let formatted = text;
      try {
        formatted = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        // Biarkan teks asli jika bukan JSON
      }
      setLiveMap((prev) => ({
        ...prev,
        [ep.id]: {
          status: `${res.status} ${res.statusText || "OK"}`,
          body: formatted,
          loading: false,
        },
      }));
    } catch {
      setLiveMap((prev) => ({
        ...prev,
        [ep.id]: {
          status: "Gagal",
          body: "Tidak dapat menghubungi server dari peramban.",
          loading: false,
        },
      }));
    }
  }

  async function copyCurl(ep: EndpointSpec) {
    const target = `${window.location.origin}${ep.testPath ?? ep.path}`;
    const cmd = ep.requestExample
      ? `curl -X ${ep.method} "${target}" -H "Content-Type: application/json" -d '${ep.requestExample.replace(/\n\s*/g, " ")}'`
      : `curl -X ${ep.method} "${target}"`;
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedId(ep.id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Abaikan kegagalan clipboard
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1380px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
      <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium text-brand-ink">Spesifikasi OpenAPI 3.1</p>
          <h1 className="mt-1.5 font-serif text-[32px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[40px]">
            Dokumentasi API Wiki UMK
          </h1>
          <p className="mt-2 max-w-[60ch] text-[14px] leading-relaxed text-muted">
            Endpoint layanan health, autentikasi sesi Better Auth, kategori, serta pengelolaan artikel versi 0.4.0.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href="/openapi.yaml"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-4 text-[13px] font-medium text-ink transition-[background-color,border-color,transform] duration-150 hover:-translate-y-0.5 hover:border-line-strong hover:bg-fill"
          >
            <FileCode2 size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>openapi.yaml</span>
          </a>
          <Link
            href="/"
            data-fill
            className="btn-fill inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-[13px] font-medium text-white"
          >
            <span className="btn-fill-bg" aria-hidden="true" />
            <ArrowLeft size={15} strokeWidth={1.6} aria-hidden="true" />
            <span>Beranda Utama</span>
          </Link>
        </div>
      </div>

      {/* Ringkasan kontrak respons */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="surface-card rounded-2xl p-5">
          <p className="text-[12px] font-medium text-muted">Amplop Respons Standar</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
            Endpoint data mengembalikan JSON seragam dengan penanda status dan payload utama.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-chrome/80 p-3 font-mono text-[12px] text-ink">
            {`{ "success": true, "data": ... }`}
          </pre>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <p className="text-[12px] font-medium text-muted">Autentikasi Sesi</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
            Operasi admin memakai cookie sesi Better Auth HttpOnly SameSite Lax tanpa pembungkus amplop.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-chrome/80 p-3 font-mono text-[12px] text-ink">
            {`better-auth.session_token (HttpOnly)`}
          </pre>
        </div>

        <div className="surface-card rounded-2xl p-5">
          <p className="text-[12px] font-medium text-muted">Keamanan Konten</p>
          <p className="mt-1.5 text-[14px] leading-relaxed text-ink">
            Seluruh isi artikel berformat Markdown dan selalu disanitasi di server saat simpan maupun baca.
          </p>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-chrome/80 p-3 font-mono text-[12px] text-ink">
            {`Base URL /api · License MIT`}
          </pre>
        </div>
      </div>

      {/* Kontrol pencarian dan penyaring grup endpoint */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filter kelompok endpoint" className="flex flex-wrap gap-1.5">
          {GROUPS.map((g) => {
            const active = group === g;
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGroup(g)}
                aria-pressed={active}
                className={`inline-flex h-9 items-center rounded-xl border px-3.5 text-[13px] font-medium transition-[background-color,border-color,transform] duration-150 hover:-translate-y-px ${
                  active
                    ? "border-brand bg-brand text-white hover:bg-brand-hover"
                    : "border-line bg-surface text-ink hover:border-line-strong hover:bg-fill"
                }`}
              >
                {g}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={16}
            strokeWidth={1.6}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari path atau metode"
            aria-label="Cari endpoint API"
            className="h-10 w-full rounded-xl border border-line-strong bg-surface pl-9 pr-9 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian endpoint"
              className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted transition-[background-color,transform] duration-150 hover:scale-105 hover:bg-fill hover:text-ink"
            >
              <X size={14} strokeWidth={1.6} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Daftar endpoint interaktif */}
      <div className="mt-5 space-y-3">
        {visible.length === 0 ? (
          <div className="surface-card rounded-2xl p-8 text-center">
            <p className="text-[14px] text-muted">Tidak ada endpoint yang cocok dengan saringan ini.</p>
          </div>
        ) : (
          visible.map((ep) => {
            const expanded = openId === ep.id;
            const live = liveMap[ep.id];
            return (
              <div key={ep.id} className="surface-card overflow-hidden rounded-2xl">
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? "" : ep.id)}
                  aria-expanded={expanded}
                  className="group flex w-full flex-col gap-2 px-5 py-4 text-left transition-[background-color,transform] duration-150 hover:-translate-y-px hover:bg-fill/85 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-3">
                    <span
                      className={`inline-flex min-w-[68px] justify-center rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold ${methodClass(ep.method)}`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono text-[14px] font-medium text-ink">{ep.path}</span>
                    {ep.auth && (
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-chrome px-2 py-0.5 text-[11px] font-medium text-muted">
                        <Lock size={11} strokeWidth={1.7} aria-hidden="true" />
                        Sesi
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-[13px] text-muted">{ep.summary}</span>
                    <span className="inline-flex shrink-0 transition-transform duration-200 group-hover:translate-y-0.5">
                      <ChevronDown
                        size={16}
                        strokeWidth={1.6}
                        aria-hidden="true"
                        className={`text-muted transition-transform duration-200 group-hover:text-ink ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </div>
                </button>

                <div
                  data-accordion-body
                  data-open={expanded}
                  inert={!expanded || undefined}
                  aria-hidden={!expanded}
                  className="accordion-panel"
                >
                  <div>
                    <div className="border-t border-line bg-chrome/30 px-5 py-5">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <p className="max-w-[68ch] text-[14px] leading-relaxed text-muted">
                          {ep.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-2">
                          {ep.canTryGet && (
                            <button
                              type="button"
                              onClick={() => tryEndpoint(ep)}
                              data-fill
                              className="btn-fill inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-[12px] font-medium text-white"
                            >
                              <span className="btn-fill-bg" aria-hidden="true" />
                              <Play size={13} strokeWidth={1.8} aria-hidden="true" />
                              <span>Uji Langsung</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => copyCurl(ep)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3.5 text-[12px] font-medium text-ink transition-[background-color,border-color,transform] duration-150 hover:-translate-y-px hover:border-line-strong hover:bg-fill"
                          >
                            {copiedId === ep.id ? (
                              <>
                                <Check size={13} strokeWidth={1.8} className="text-brand-ink" aria-hidden="true" />
                                <span>cURL tersalin</span>
                              </>
                            ) : (
                              <>
                                <Copy size={13} strokeWidth={1.6} aria-hidden="true" />
                                <span>Salin cURL</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {ep.params && ep.params.length > 0 && (
                        <div className="mt-4">
                          <p className="text-[12px] font-medium text-muted">Parameter</p>
                          <div className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                            {ep.params.map((p) => (
                              <div
                                key={p.name}
                                className="flex flex-col gap-1 px-4 py-2.5 text-[13px] sm:flex-row sm:items-center sm:justify-between"
                              >
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-medium text-ink">{p.name}</span>
                                  <span className="rounded bg-chrome px-1.5 py-0.5 font-mono text-[11px] text-muted">
                                    {p.location} · {p.type}
                                  </span>
                                  {p.required && (
                                    <span className="text-[11px] font-medium text-brand-ink">Wajib</span>
                                  )}
                                </div>
                                <span className="text-muted">{p.note}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
                        {ep.requestExample && (
                          <div>
                            <p className="text-[12px] font-medium text-muted">Contoh Request Body</p>
                            <pre className="mt-2 overflow-x-auto rounded-xl border border-line bg-surface p-4 font-mono text-[12px] leading-relaxed text-ink">
                              {ep.requestExample}
                            </pre>
                          </div>
                        )}

                        <div className={ep.requestExample ? "" : "lg:col-span-2"}>
                          <p className="text-[12px] font-medium text-muted">
                            {`Respons ${ep.responseStatus}`}
                          </p>
                          <pre className="mt-2 overflow-x-auto rounded-xl border border-line bg-surface p-4 font-mono text-[12px] leading-relaxed text-ink">
                            {ep.responseExample}
                          </pre>
                        </div>
                      </div>

                      {live && (
                        <div className="mt-4">
                          <p className="text-[12px] font-medium text-brand-ink">
                            Hasil Uji Langsung ({live.status})
                          </p>
                          <pre className="mt-2 max-h-64 overflow-auto rounded-xl border border-brand/25 bg-surface p-4 font-mono text-[12px] leading-relaxed text-ink">
                            {live.loading ? "Mengambil respons dari server..." : live.body}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
