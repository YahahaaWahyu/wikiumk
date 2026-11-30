// Self-check data & idempotensi seed kategori/artikel: node scripts/seed-articles.test.mjs
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { ARTICLES, CATEGORIES } from "../prisma/seed-data.mjs";
import { seedCategoriesAndArticles } from "../prisma/seed.mjs";

// 1. Validasi bentuk dan integritas data seed.
assert.equal(CATEGORIES.length, 3, "harus ada 3 kategori");
assert.equal(ARTICLES.length, 23, "harus ada 23 artikel");

const categorySlugs = new Set(CATEGORIES.map((c) => c.slug));
assert.equal(categorySlugs.size, CATEGORIES.length, "slug kategori harus unik");

const articleSlugs = new Set();
const countByCategory = new Map();
for (const a of ARTICLES) {
  assert.ok(a.slug && !articleSlugs.has(a.slug), `slug artikel duplikat/kosong: ${a.slug}`);
  articleSlugs.add(a.slug);
  assert.ok(a.title.length > 0 && a.title.length <= 200, `judul tidak valid: ${a.slug}`);
  assert.ok(a.summary.length > 0 && a.summary.length <= 300, `ringkasan tidak valid: ${a.slug}`);
  assert.ok(a.content.length > 0, `isi kosong: ${a.slug}`);
  assert.ok(Number.isInteger(a.readCount) && a.readCount >= 0, `readCount tidak valid: ${a.slug}`);
  assert.ok(categorySlugs.has(a.categorySlug), `categorySlug tidak dikenal: ${a.categorySlug}`);
  assert.ok(!Number.isNaN(Date.parse(a.createdAt)), `createdAt tidak valid: ${a.slug}`);
  assert.ok(!Number.isNaN(Date.parse(a.updatedAt)), `updatedAt tidak valid: ${a.slug}`);
  countByCategory.set(a.categorySlug, (countByCategory.get(a.categorySlug) ?? 0) + 1);
}

assert.equal(countByCategory.get("akademik"), 13);
assert.equal(countByCategory.get("organisasi"), 6);
assert.equal(countByCategory.get("lainnya"), 4);

// 2. Uji idempotensi seedCategoriesAndArticles tanpa database sungguhan.
const categoriesTable = new Map();
const articlesTable = new Map();

const fakeClient = {
  async query(sql, params) {
    if (sql.includes('INSERT INTO "category"')) {
      const [id, slug, name, description] = params;
      if (categoriesTable.has(slug)) return { rows: [] };
      categoriesTable.set(slug, { id, slug, name, description });
      return { rows: [{ id }] };
    }
    if (sql.includes('SELECT id FROM "category"')) {
      const row = categoriesTable.get(params[0]);
      return { rows: row ? [{ id: row.id }] : [] };
    }
    if (sql.includes('INSERT INTO "article"')) {
      const [id, slug, title, summary, content, readCount, authorId, categoryId, createdAt, updatedAt] =
        params;
      if (articlesTable.has(slug)) return { rows: [] };
      articlesTable.set(slug, {
        id,
        slug,
        title,
        summary,
        content,
        readCount,
        authorId,
        categoryId,
        createdAt,
        updatedAt,
      });
      return { rows: [{ id }] };
    }
    throw new Error(`Query tak terduga: ${sql}`);
  },
};

const first = await seedCategoriesAndArticles(fakeClient, "admin-id-1");
assert.deepEqual(first, { categoriesInserted: 3, articlesInserted: 23 });
assert.equal(categoriesTable.size, 3);
assert.equal(articlesTable.size, 23);

// Pastikan relasi authorId & categoryId terpasang benar.
const sample = articlesTable.get("beasiswa-ppm-2026");
assert.equal(sample.authorId, "admin-id-1");
assert.equal(sample.categoryId, categoriesTable.get("akademik").id);

// Ubah judul satu artikel, jalankan seed ulang — perubahan tidak boleh tertimpa.
sample.title = "Judul Diubah Admin";
const second = await seedCategoriesAndArticles(fakeClient, "admin-id-1");
assert.deepEqual(second, { categoriesInserted: 0, articlesInserted: 0 });
assert.equal(articlesTable.get("beasiswa-ppm-2026").title, "Judul Diubah Admin");

// 3. Sinkronisasi dengan src/lib/data.ts — situs masih membaca berkas itu,
//    jadi kedua salinan wajib berisi daftar slug yang sama.
const slugsOf = (text) =>
  [...new Set([...text.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]))].sort();
const siteSlugs = slugsOf(await readFile(new URL("../src/lib/data.ts", import.meta.url), "utf8"));
const seedSlugs = slugsOf(await readFile(new URL("../prisma/seed-data.mjs", import.meta.url), "utf8"));
assert.equal(
  siteSlugs.length,
  ARTICLES.length + CATEGORIES.length,
  `ekstraksi slug dari data.ts tidak lengkap (${siteSlugs.length})`,
);
assert.deepEqual(siteSlugs, seedSlugs, "slug src/lib/data.ts dan prisma/seed-data.mjs berbeda — perbarui keduanya");

console.log("seed-articles: semua asersi lulus ✓");
