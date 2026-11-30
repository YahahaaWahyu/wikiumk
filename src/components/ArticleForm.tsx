"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import EditorMarkdown from "@/components/EditorMarkdown";
import Field, { inputClass } from "@/components/Field";
import SaveDialog from "@/components/SaveDialog";
import { formatDate, type ArticleDetail, type Category } from "@/lib/data";

const buttonClass =
  "inline-flex h-10 min-w-[140px] items-center justify-center rounded-md px-6 text-[13px]";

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
  // Ref sinkron berfungsi sebagai penjaga karena render ulang yang menonaktifkan
  // tombol selesai setelah klik kedua bisa tiba, jadi ref ini yang menahan klik ganda.
  const savingRef = useRef(false);

  async function save() {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(isEdit ? `/api/articles/${encodeURIComponent(article!.slug)}` : "/api/articles", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, summary, content }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { message?: string } | null;
        savingRef.current = false;
        setError(body?.message ?? "Gagal menyimpan artikel");
        setDialog(false);
        return;
      }
      // Pada jalur sukses ref sengaja tidak dilepas karena dialog baru benar-benar
      // hilang saat navigasi selesai dan jendela itu harus tetap terkunci.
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

        {error && (
          <p role="alert" className="mt-4 text-[13px] leading-4 text-red-600">
            {error}
          </p>
        )}

        <div className="mt-10 flex justify-end gap-[14px]">
          <Link
            href="/admin"
            className={`${buttonClass} border border-line bg-chrome text-ink`}
          >
            Batal
          </Link>
          <button type="submit" disabled={saving} className={`${buttonClass} bg-dark text-paper disabled:opacity-40`}>
            {isEdit ? "Simpan perubahan" : "Simpan"}
          </button>
        </div>
      </form>

      {/* Di luar <form> agar tombol dialog tidak pernah ikut submit form. */}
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
