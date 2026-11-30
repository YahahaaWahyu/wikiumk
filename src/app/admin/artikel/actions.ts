"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface HasilSimpan {
  ok: boolean;
  error?: string;
  slug?: string;
}

const gagal = (error: string): HasilSimpan => ({ ok: false, error });

// Slug dari judul. Tanda baca dibuang, spasi jadi strip.
const buatSlug = (judul: string) =>
  judul
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80) || "artikel";

export async function simpanArtikel(input: {
  // Ada slug = ubah artikel lama; kosong = artikel baru.
  slug?: string;
  title: string;
  summary: string;
  content: string;
  categorySlug: string;
}): Promise<HasilSimpan> {
  // Server action bisa dipanggil siapa pun lewat POST, jadi gerbang sesi dan
  // role wajib di sini, bukan hanya di layout.
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return gagal("Sesi berakhir, masuk kembali.");
  if (session.user.role !== "ADMIN") return gagal("Hanya admin yang boleh menyimpan.");

  const title = input.title.trim();
  const summary = input.summary.trim();
  const content = input.content.trim();
  const categorySlug = input.categorySlug.trim();

  if (!title) return gagal("Judul wajib diisi.");
  if (title.length > 200) return gagal("Judul maksimal 200 karakter.");
  if (summary.length > 300) return gagal("Ringkasan maksimal 300 karakter.");
  if (!content) return gagal("Isi artikel wajib diisi.");
  if (!categorySlug) return gagal("Kategori wajib dipilih.");

  const kategori = await prisma.category.findUnique({ where: { slug: categorySlug } });
  if (!kategori) return gagal("Kategori tidak dikenal.");

  const isi = { title, summary, content, categoryId: kategori.id };

  if (input.slug) {
    const lama = await prisma.article.findUnique({ where: { slug: input.slug } });
    if (!lama) return gagal("Artikel tidak ditemukan.");
    await prisma.article.update({ where: { slug: input.slug }, data: isi });
    return { ok: true, slug: input.slug };
  }

  const dasar = buatSlug(title);
  let slug = dasar;
  for (let n = 2; await prisma.article.findUnique({ where: { slug } }); n += 1) {
    slug = `${dasar}-${n}`;
  }

  await prisma.article.create({
    data: { ...isi, slug, authorId: session.user.id },
  });
  return { ok: true, slug };
}
