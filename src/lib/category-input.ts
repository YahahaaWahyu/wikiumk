// Validasi input kategori, dipisah dari lapisan data supaya bisa diuji tanpa
// memuat Prisma, auth, dan next/server.

export interface CategoryInput {
  name: string;
}

// Validasi mengikuti aturan yang sama dengan input artikel, nama kategori
// dirapikan menjadi satu spasi sepanjang maksimal 50 karakter.
export function parseCategoryInput(
  body: unknown,
): { ok: true; value: CategoryInput } | { ok: false; message: string } {
  if (typeof body !== "object" || body === null) {
    return { ok: false, message: "Body harus objek JSON" };
  }
  const b = body as Record<string, unknown>;
  if (b.name !== undefined && typeof b.name !== "string") {
    return { ok: false, message: "Nama kategori harus berupa teks" };
  }
  const name = (typeof b.name === "string" ? b.name : "")
    .trim()
    .replace(/\s+/g, " ");
  if (!name) return { ok: false, message: "Nama kategori wajib diisi" };
  if (name.length > 50) return { ok: false, message: "Nama kategori maksimal 50 karakter" };
  return { ok: true, value: { name } };
}

// Slug dibuat dari nama; kekosongan jatuh ke "kategori" supaya link selalu ada.
export function categorySlug(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
  return base || "kategori";
}
