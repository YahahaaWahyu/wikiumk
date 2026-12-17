// Validasi input forum, dipisah dari lapisan data supaya bisa diuji tanpa
// memuat Prisma, auth, maupun next/server.

export interface ForumPostInput {
  title: string;
  content: string;
  community: string;
  category?: string;
  isAnonymous: boolean;
}

export interface ForumCommentInput {
  content: string;
  parentId?: string;
  isAnonymous: boolean;
}

export interface ForumCommunityInput {
  name: string;
  slug: string;
  description: string;
  rules: string[];
}

function asObject(body: unknown): Record<string, unknown> | null {
  if (typeof body !== "object" || body === null || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
}

// Pilihan anonim hanya benar bila bertipe boolean, selain itu dianggap false
// supaya pengguna yang tidak mengirim field ini tetap tampil dengan nama.
function asBoolean(value: unknown): boolean | null {
  if (value === undefined) return false;
  if (typeof value !== "boolean") return null;
  return value;
}

// Postingan baru dari /forum/baru. Kategori flair bersifat opsional karena
// pilihan "Tanpa flair" memakai string kosong.
export function parseForumPostInput(
  body: unknown,
): { ok: true; value: ForumPostInput } | { ok: false; message: string } {
  const b = asObject(body);
  if (!b) return { ok: false, message: "Body harus objek JSON" };

  const title = typeof b.title === "string" ? b.title.trim() : "";
  const content = typeof b.content === "string" ? b.content.trim() : "";
  const community = typeof b.community === "string" ? b.community.trim() : "";

  if (!title) return { ok: false, message: "Judul postingan wajib diisi" };
  if (title.length > 200) return { ok: false, message: "Judul postingan maksimal 200 karakter" };
  if (!content) return { ok: false, message: "Isi postingan wajib diisi" };
  if (content.length > 10000) {
    return { ok: false, message: "Isi postingan maksimal 10000 karakter" };
  }
  if (!community) return { ok: false, message: "Komunitas wajib dipilih" };
  if (b.category !== undefined && typeof b.category !== "string") {
    return { ok: false, message: "Kategori harus berupa teks" };
  }
  const isAnonymous = asBoolean(b.isAnonymous);
  if (isAnonymous === null) return { ok: false, message: "isAnonymous harus boolean" };
  const category = typeof b.category === "string" ? b.category.trim() : "";
  return {
    ok: true,
    value: { title, content, community, isAnonymous, ...(category ? { category } : {}) },
  };
}

// Komentar atau balasan dari form komentar di detail postingan.
export function parseForumCommentInput(
  body: unknown,
): { ok: true; value: ForumCommentInput } | { ok: false; message: string } {
  const b = asObject(body);
  if (!b) return { ok: false, message: "Body harus objek JSON" };

  const content = typeof b.content === "string" ? b.content.trim() : "";
  if (!content) return { ok: false, message: "Komentar wajib diisi" };
  if (content.length > 2000) {
    return { ok: false, message: "Komentar maksimal 2000 karakter" };
  }
  if (b.parentId !== undefined && typeof b.parentId !== "string") {
    return { ok: false, message: "parentId harus berupa teks" };
  }
  const isAnonymous = asBoolean(b.isAnonymous);
  if (isAnonymous === null) return { ok: false, message: "isAnonymous harus boolean" };
  const parentId = typeof b.parentId === "string" ? b.parentId.trim() : "";
  return { ok: true, value: { content, isAnonymous, ...(parentId ? { parentId } : {}) } };
}

// Suara postingan. Nilai 0 berarti membatalkan suara yang sudah diberikan.
export function parseVoteInput(
  body: unknown,
): { ok: true; value: 1 | -1 | 0 } | { ok: false; message: string } {
  const b = asObject(body);
  if (!b) return { ok: false, message: "Body harus objek JSON" };

  const value = b.value;
  if (value !== 1 && value !== -1 && value !== 0) {
    return { ok: false, message: "Suara harus bernilai 1, -1, atau 0" };
  }
  return { ok: true, value };
}

// Komunitas baru dari /f/baru. Pola slug disamakan dengan yang sudah divalidasi
// di CommunityForm.tsx supaya pesan galatnya identik.
export function parseForumCommunityInput(
  body: unknown,
): { ok: true; value: ForumCommunityInput } | { ok: false; message: string } {
  const b = asObject(body);
  if (!b) return { ok: false, message: "Body harus objek JSON" };

  const name = typeof b.name === "string" ? b.name.trim() : "";
  const slug = typeof b.slug === "string" ? b.slug.trim() : "";
  const description = typeof b.description === "string" ? b.description.trim() : "";

  if (name.length < 2 || name.length > 50) {
    return { ok: false, message: "Nama komunitas harus antara 2 hingga 50 karakter" };
  }
  if (!/^[a-z0-9][a-z0-9-]{1,31}$/.test(slug)) {
    return { ok: false, message: "Slug hanya boleh huruf kecil, angka, dan tanda hubung (2 hingga 32 karakter)" };
  }
  if (description.length < 10 || description.length > 300) {
    return { ok: false, message: "Deskripsi harus antara 10 hingga 300 karakter" };
  }
  if (b.rules !== undefined && !Array.isArray(b.rules)) {
    return { ok: false, message: "Aturan komunitas harus berupa daftar teks" };
  }
  const rawRules = Array.isArray(b.rules) ? b.rules : [];
  if (rawRules.some((r) => typeof r !== "string")) {
    return { ok: false, message: "Aturan komunitas harus berupa daftar teks" };
  }
  const rules = rawRules.map((r) => (r as string).trim()).filter(Boolean);
  if (rules.length > 8) return { ok: false, message: "Aturan komunitas maksimal 8 butir" };

  return { ok: true, value: { name, slug, description, rules } };
}
