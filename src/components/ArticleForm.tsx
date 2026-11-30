"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import EditorMarkdown from "@/components/EditorMarkdown";
import Field, { inputClass } from "@/components/Field";
import SaveDialog from "@/components/SaveDialog";
import type { ArticleDetail, Category } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { simpanArtikel } from "@/app/admin/artikel/actions";

const buttonClass =
  "inline-flex h-10 min-w-[140px] items-center justify-center rounded-md px-6 text-[13px]";

export default function ArticleForm({
  article,
  categories,
}: {
  article?: ArticleDetail;
  categories: Category[];
}) {
  // Mode diturunkan dari keberadaan artikel, jadi keduanya tidak bisa beda pendapat.
  const isEdit = !!article;
  const router = useRouter();
  const [title, setTitle] = useState(article?.title ?? "");
  const [summary, setSummary] = useState(article?.summary ?? "");
  const [content, setContent] = useState(article?.content ?? "");
  const [category, setCategory] = useState(article?.category.slug ?? "");
  const [dialog, setDialog] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const simpan = async () => {
    setBusy(true);
    setError(null);
    const hasil = await simpanArtikel({
      slug: article?.slug,
      title,
      summary,
      content,
      categorySlug: category,
    });
    setBusy(false);
    if (!hasil.ok) {
      // Dialog tetap terbuka supaya pesan penolakan terbaca, bukan hilang diam-diam.
      setError(hasil.error ?? "Gagal menyimpan.");
      return;
    }
    setDialog(false);
    router.push("/admin");
    router.refresh();
  };

  return (
    <>
      <h1 className="text-[24px] font-bold leading-[29px]">
        {isEdit ? "Ubah artikel" : "Buat artikel baru"}
      </h1>

      <nav aria-label="Breadcrumb" className="mt-[9px] text-[13px] leading-4 text-muted">
        <Link href="/admin" className="hover:underline">
          Kelola artikel
        </Link>
        {" / "}
        <span>{isEdit ? "Ubah artikel" : "Artikel baru"}</span>
      </nav>

      {isEdit && (
        <span className="mt-[10px] inline-block rounded-full border border-line bg-chrome px-4 py-[3px] text-[13px] leading-4 text-muted">
          Mengubah artikel yang sudah ada
        </span>
      )}

      <form
        className={isEdit ? "mt-[30px]" : "mt-8"}
        onSubmit={(e) => {
          e.preventDefault();
          setError(null);
          setDialog(true);
        }}
      >
        <Field
          htmlFor="title"
          label="Judul"
          counter={<span className="text-[13px] text-muted">{title.length}/200</span>}
        >
          <input
            id="title"
            name="title"
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Judul artikel"
            className={inputClass}
          />
        </Field>

        <div className="mt-7">
          <Field htmlFor="category" label="Kategori">
            <select
              id="category"
              name="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`${inputClass} max-w-[360px]`}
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
            <p className="mt-2 text-[11px] leading-[13px] text-muted">
              slug: {article.slug} (tidak bisa diubah)
            </p>
          )}
        </div>

        <div className="mt-7">
          <Field
            htmlFor="summary"
            label="Ringkasan"
            counter={<span className="text-[13px] text-muted">{summary.length}/300</span>}
          >
            <textarea
              id="summary"
              name="summary"
              maxLength={300}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Ringkasan singkat artikel"
              className={`${inputClass} h-[90px] resize-none py-3`}
            />
          </Field>
        </div>

        <div className="mt-7">
          <Field htmlFor="content" label="Isi artikel">
            <EditorMarkdown
              id="content"
              placeholder="Tulis isi artikel dalam markdown..."
              value={content}
              onChange={setContent}
            />
          </Field>
        </div>

        {isEdit && article && (
          <p className="mt-6 text-[11px] leading-[13px] text-muted">
            Terakhir diperbarui {formatDate(article.updatedAt)}
          </p>
        )}

        <div className="mt-10 flex justify-end gap-[14px]">
          <Link
            href="/admin"
            className={`${buttonClass} border border-line bg-chrome text-ink`}
          >
            Batal
          </Link>
          <button type="submit" className={`${buttonClass} bg-dark text-paper`}>
            {isEdit ? "Simpan perubahan" : "Simpan"}
          </button>
        </div>
      </form>

      {/* Di luar <form> agar tombol dialog tidak pernah ikut submit form. */}
      {dialog && (
        <SaveDialog
          articleTitle={title}
          isEdit={isEdit}
          busy={busy}
          error={error}
          onCancel={() => {
            if (busy) return;
            setDialog(false);
            setError(null);
          }}
          onConfirm={simpan}
        />
      )}
    </>
  );
}
