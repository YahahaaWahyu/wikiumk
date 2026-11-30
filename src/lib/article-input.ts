// Validasi input artikel, dipisah dari lapisan data supaya bisa diuji tanpa
// memuat Prisma, auth, dan next/server.

export interface ArticleInput {
  title: string;
  category: string;
  summary: string;
  content: string;
}

// Validasi mengikuti skema ArticleInput di openapi.yaml.
export function parseArticleInput(
  body: unknown,
): { ok: true; value: ArticleInput } | { ok: false; message: string } {
  if (typeof body !== "object" || body === null) {
    return { ok: false, message: "Body harus objek JSON" };
  }
  const b = body as Record<string, unknown>;
  const title = typeof b.title === "string" ? b.title.trim() : "";
  const category = typeof b.category === "string" ? b.category.trim() : "";
  const summary = typeof b.summary === "string" ? b.summary : "";
  const content = typeof b.content === "string" ? b.content.trim() : "";

  if (!title) return { ok: false, message: "Judul artikel wajib diisi" };
  if (title.length > 200) return { ok: false, message: "Judul artikel maksimal 200 karakter" };
  if (!category) return { ok: false, message: "Kategori wajib dipilih" };
  if (summary.length > 300) return { ok: false, message: "Ringkasan maksimal 300 karakter" };
  if (!content) return { ok: false, message: "Isi artikel wajib diisi" };
  return { ok: true, value: { title, category, summary, content } };
}
