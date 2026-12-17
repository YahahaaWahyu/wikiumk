// Validasi input profil, dipisah dari lapisan data supaya bisa diuji tanpa
// memuat Prisma, auth, dan next/server.

export interface ProfileInput {
  name: string;
}

// Validasi mengikuti kontrak POST /api/profile di openapi.yaml.
export function parseProfileInput(
  body: unknown,
): { ok: true; value: ProfileInput } | { ok: false; message: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return { ok: false, message: "Body harus objek JSON" };
  }
  const name = (body as Record<string, unknown>).name;
  // Tanpa pemeriksaan tipe ini, {"name": 123} diteruskan ke Prisma dan
  // membalas 500, bukan 400.
  if (typeof name !== "string") return { ok: false, message: "Nama harus berupa teks" };

  const trimmed = name.trim();
  if (trimmed.length < 1) return { ok: false, message: "Nama wajib diisi" };
  if (trimmed.length > 100) return { ok: false, message: "Nama maksimal 100 karakter" };
  return { ok: true, value: { name: trimmed } };
}
