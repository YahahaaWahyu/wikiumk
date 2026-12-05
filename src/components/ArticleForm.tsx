"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import EditorMarkdown from "@/components/EditorMarkdown";
import Field, { inputClass } from "@/components/Field";
import SaveDialog from "@/components/SaveDialog";
import { formatDate, type ArticleDetail, type Category } from "@/lib/data";

export default function ArticleForm({
  mode,
  article,
  categories,
}: {
  mode: "new" | "edit";
  article?: ArticleDetail;
  categories: Category[];
}) {
  const isEdit = mode === "edit";
  const router = useRouter();
  const [title, setTitle] = useState(article?.title ?? "");
  const [category, setCategory] = useState(article?.category.slug ?? "");
  const [summary, setSummary] = useState(article?.summary ?? "");
  const [content, setContent] = useState(article?.content ?? "");
  const [dialog, setDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const savingRef = useRef(false);

  async function save() {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(
        isEdit ? `/api/articles/${encodeURIComponent(article!.slug)}` : "/api/articles",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, category, summary, content }),
        },
      );
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        savingRef.current = false;
        setError(body?.message ?? "Gagal menyimpan artikel");
        setDialog(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      savingRef.current = false;
      setError("Gagal menyimpan artikel, periksa koneksi");
      setDialog(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-[13px] text-muted"
      >
        <Link href="/admin" className="inline-flex items-center gap-1.5 hover:text-ink hover:underline">
          <ArrowLeft size={14} strokeWidth={1.6} aria-hidden="true" />
          <span>Kelola artikel</span>
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-ink">{isEdit ? "Ubah artikel" : "Artikel baru"}</span>
      </nav>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="font-serif text-[32px] leading-[1.1] tracking-[-0.025em] text-ink sm:text-[38px]">
            {isEdit ? "Ubah Artikel" : "Buat Artikel Baru"}
          </h1>
          <p className="mt-2 text-[14px] text-muted">
            {isEdit
              ? "Perbarui isi atau ringkasan artikel tanpa mengubah alamat slug."
              : "Tulis panduan atau pengumuman kampus dalam format Markdown."}
          </p>
        </div>

        {isEdit && (
          <span className="rounded-xl border border-line bg-chrome px-3 py-1.5 text-[12px] font-medium text-muted">
            Mode penyuntingan
          </span>
        )}
      </div>

      <form
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
        onSubmit={(e) => {
          e.preventDefault();
          setDialog(true);
        }}
      >
        {/* Kolom utama penyuntingan judul, ringkasan, dan isi markdown */}
        <div className="space-y-6">
          <Field
            htmlFor="title"
            label="Judul artikel"
            counter={
              <span className="font-mono text-[12px] tabular-nums text-muted">
                {title.length}/200
              </span>
            }
          >
            <input
              id="title"
              name="title"
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh Panduan Pengisian KRS Semester Genap"
              className={inputClass}
            />
          </Field>

          <Field
            htmlFor="summary"
            label="Ringkasan singkat"
            counter={
              <span className="font-mono text-[12px] tabular-nums text-muted">
                {summary.length}/300
              </span>
            }
          >
            <textarea
              id="summary"
              name="summary"
              maxLength={300}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Penjelasan satu atau dua kalimat untuk pratinjau kartu"
              className="w-full resize-none rounded-xl border border-line-strong bg-surface px-3.5 py-3 text-[15px] leading-relaxed text-ink placeholder:text-muted focus:border-brand focus:outline-none"
            />
          </Field>

          <Field htmlFor="content" label="Isi artikel">
            <EditorMarkdown
              id="content"
              placeholder="Tulis isi artikel lengkap dengan sintaks Markdown..."
              value={content}
              onChange={setContent}
            />
          </Field>
        </div>

        {/* Panel inspektur kanan untuk kategori, metadata, dan tindakan simpan */}
        <aside className="surface-card space-y-6 rounded-[24px] p-6 lg:sticky lg:top-24">
          <Field htmlFor="category" label="Kategori">
            <select
              id="category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                Pilih kategori
              </option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>

          {isEdit && article && (
            <div className="space-y-3 border-t border-line pt-4 text-[13px]">
              <div>
                <p className="text-[12px] font-medium text-muted">Slug permanen</p>
                <p className="mt-1 break-words font-mono text-[12px] text-ink">
                  /artikel/{article.slug}
                </p>
              </div>
              <div>
                <p className="text-[12px] font-medium text-muted">Terakhir diperbarui</p>
                <p className="mt-1 font-mono text-[12px] tabular-nums text-ink">
                  {formatDate(article.updatedAt)}
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-700 dark:text-red-300"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2.5 border-t border-line pt-4">
            <button
              type="submit"
              disabled={saving}
              data-fill
              className="btn-fill inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-[14px] font-medium text-white disabled:opacity-40"
            >
              <span className="btn-fill-bg" aria-hidden="true" />
              <Save size={16} strokeWidth={1.6} aria-hidden="true" />
              <span>{isEdit ? "Simpan perubahan" : "Terbitkan artikel"}</span>
            </button>
            <Link
              href="/admin"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl border border-line bg-chrome px-5 text-[14px] font-medium text-ink transition-colors hover:bg-fill"
            >
              Batal
            </Link>
          </div>
        </aside>
      </form>

      {dialog && (
        <SaveDialog
          articleTitle={title}
          isEdit={isEdit}
          busy={saving}
          onCancel={() => setDialog(false)}
          onConfirm={() => void save()}
        />
      )}
    </>
  );
}
