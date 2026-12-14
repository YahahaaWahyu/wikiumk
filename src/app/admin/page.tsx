import type { Metadata } from "next";
import Link from "next/link";
import { Pencil, Plus, RotateCcw, Search } from "lucide-react";
import DeleteArticleButton from "@/components/DeleteArticleButton";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import Pagination from "@/components/Pagination";
import { Select } from "@/components/ui/Select";
import { getCategories, searchArticles } from "@/lib/articles";
import { categoryDotClass, formatDate } from "@/lib/data";

export const metadata: Metadata = {
  title: "Kelola Artikel",
  description: "Tambah, sunting, dan hapus artikel di PojokUMK.",
};

// searchParams menentukan isi tabel, jadi route ini wajib dirender per permintaan.
export const instant = false;

type Params = { [key: string]: string | string[] | undefined };

export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<Params>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const selectedCategory = typeof sp.category === "string" ? sp.category : "";
  const rawPage = typeof sp.page === "string" ? Number(sp.page) : 1;
  const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1;

  const categories = await getCategories();
  const { data, pagination } = await searchArticles(q, selectedCategory, page);

  const buildLink = (target: number, categorySlug?: string) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (categorySlug) params.set("category", categorySlug);
    if (target > 1) params.set("page", String(target));
    const qs = params.toString();
    return qs ? `/admin?${qs}` : "/admin";
  };

  const hasFilters = Boolean(q || selectedCategory);

  return (
    <>
      <Navbar variant="admin" />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
        <div className="mx-auto w-full max-w-[1380px] px-4 pt-8 pb-20 sm:px-6 lg:px-10">
          <div className="flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[13px] font-medium text-brand-ink">Ruang Pengelola</p>
              <h1
                data-split="lines"
                data-intro
                className="mt-2 font-serif text-[32px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[40px]"
              >
                Kelola Artikel
              </h1>
              <p className="mt-2 font-mono text-[13px] tabular-nums text-muted">
                {pagination.total.toLocaleString("id-ID")} artikel tercatat di direktori
              </p>
            </div>

            <Link
              href="/admin/artikel/baru"
              data-fill
              className="btn-fill inline-flex h-11 w-fit items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white"
            >
              <span className="btn-fill-bg" aria-hidden="true" />
              <Plus size={16} strokeWidth={1.8} aria-hidden="true" />
              <span>Artikel baru</span>
            </Link>
          </div>

          <form
            method="get"
            data-reveal="up"
            data-intro
            action="/admin"
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1 sm:max-w-[340px]">
              <Search
                size={16}
                strokeWidth={1.6}
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                name="q"
                defaultValue={q}
                maxLength={100}
                aria-label="Cari artikel"
                placeholder="Cari judul atau ringkasan"
                className="h-11 w-full rounded-xl border border-line-strong bg-surface pl-10 pr-4 text-[14px] text-ink placeholder:text-muted focus:border-brand focus:outline-none"
              />
            </div>

            <Select
              key={selectedCategory}
              name="category"
              defaultValue={selectedCategory}
              ariaLabel="Saring kategori"
              className="w-full sm:w-[190px]"
              options={[
                { value: "", label: "Semua kategori" },
                ...categories.map((c) => ({ value: c.slug, label: c.name })),
              ]}
            />

            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-line bg-chrome px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
              >
                Terapkan
              </button>
              {hasFilters && (
                <Link
                  href="/admin"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-[13px] font-medium text-muted transition-colors duration-150 hover:bg-fill hover:text-ink"
                >
                  <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
                  <span>Reset</span>
                </Link>
              )}
            </div>
          </form>

          {data.length === 0 ? (
            <div className="surface-card mt-6 flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
              <p className="font-serif text-[24px] text-ink">Tidak ada hasil ditemukan</p>
              <p className="mt-2 text-[14px] text-muted">
                Coba ubah kata kunci saringan atau buat artikel baru untuk PojokUMK.
              </p>
            </div>
          ) : (
            <>
              {/* Daftar kartu responsif untuk ponsel dan tablet tanpa scroll horizontal */}
              <div className="mt-6 space-y-3 md:hidden">
                {data.map((article) => (
                  <div
                    key={article.slug}
                    className="surface-card rounded-2xl p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-[12px] text-muted">
                      <span className="inline-flex items-center gap-2 font-medium text-ink">
                        <span
                          className={`h-2 w-2 rounded-full ${categoryDotClass(article.category.slug)}`}
                          aria-hidden="true"
                        />
                        {article.category.name}
                      </span>
                      <span className="font-mono tabular-nums">
                        {formatDate(article.createdAt)}
                      </span>
                    </div>

                    <Link
                      href={`/artikel/${article.slug}`}
                      className="mt-2 block text-[16px] font-medium leading-snug text-ink hover:text-brand-ink hover:underline"
                    >
                      {article.title}
                    </Link>

                    <p className="mt-1 text-[13px] text-muted">{article.author.name}</p>

                    <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                      <Link
                        href={`/admin/artikel/${article.slug}/ubah`}
                        className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-line bg-chrome px-3 text-[13px] font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-fill active:scale-[0.97]"
                      >
                        <Pencil size={14} strokeWidth={1.6} aria-hidden="true" />
                        <span>Ubah</span>
                      </Link>
                      <DeleteArticleButton slug={article.slug} title={article.title} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Tabel responsif untuk desktop tanpa lebar minimum berlebih */}
              <div className="surface-card mt-6 hidden overflow-hidden rounded-2xl md:block">
                <table className="w-full table-fixed border-collapse text-[14px]">
                  <thead>
                    <tr className="border-b border-line bg-chrome/70 text-[12px] text-muted">
                      <th className="w-[42%] px-5 py-4 text-left font-medium">Judul</th>
                      <th className="w-[15%] px-4 py-4 text-left font-medium">Kategori</th>
                      <th className="w-[15%] px-4 py-4 text-left font-medium">Penulis</th>
                      <th className="w-[13%] px-4 py-4 text-left font-medium">Dibuat</th>
                      <th className="w-[15%] px-5 py-4 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {data.map((article) => (
                      <tr
                        key={article.slug}
                        className="transition-colors hover:bg-chrome/45"
                      >
                        <td className="px-5 py-4 align-middle">
                          <Link
                            href={`/artikel/${article.slug}`}
                            className="block truncate font-medium text-ink hover:text-brand-ink hover:underline"
                          >
                            {article.title}
                          </Link>
                          <span className="mt-0.5 block truncate font-mono text-[11px] text-muted">
                            /{article.slug}
                          </span>
                        </td>
                        <td className="px-4 py-4 align-middle">
                          <span className="inline-flex items-center gap-2 text-[13px] text-ink">
                            <span
                              className={`h-2 w-2 shrink-0 rounded-full ${categoryDotClass(article.category.slug)}`}
                              aria-hidden="true"
                            />
                            <span className="truncate">{article.category.name}</span>
                          </span>
                        </td>
                        <td className="truncate px-4 py-4 align-middle text-[13px] text-muted">
                          {article.author.name}
                        </td>
                        <td className="px-4 py-4 align-middle font-mono text-[12px] tabular-nums text-muted">
                          {formatDate(article.createdAt)}
                        </td>
                        <td className="px-5 py-4 text-right align-middle">
                          <div className="inline-flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/artikel/${article.slug}/ubah`}
                              className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-line bg-chrome px-3 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-fill"
                            >
                              <Pencil size={14} strokeWidth={1.6} aria-hidden="true" />
                              <span>Ubah</span>
                            </Link>
                            <DeleteArticleButton slug={article.slug} title={article.title} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <div className="mt-10">
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              buildHref={(n) => buildLink(n, selectedCategory || undefined)}
              label="Halaman kelola artikel"
            />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
