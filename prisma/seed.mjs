// Seed akun, kategori, dan artikel pengembangan Wiki UMK.
//
// Hash memakai `better-auth/crypto` — fungsi yang sama dengan
// `ctx.context.password` di src/lib/auth.ts — supaya hash yang tersimpan
// identik dengan akun yang dibuat lewat POST /api/auth/sign-up/email.
import "dotenv/config";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { generateRandomString, hashPassword, verifyPassword } from "better-auth/crypto";
import { ARTICLES, CATEGORIES } from "./seed-data.mjs";

const ADMIN_EMAIL = "admin@dev.com";

const USERS = [
  { name: "Admin", email: ADMIN_EMAIL, password: "admin123", role: "ADMIN" },
  { name: "Mahasiswa", email: "student@dev.com", password: "student123", role: "USER" },
];

async function ensureUser(client, { name, email, password, role }) {
  const found = await client.query('SELECT id FROM "user" WHERE email = $1', [email]);
  let userId;
  if (found.rows.length) {
    userId = found.rows[0].id;
    console.log(`user  ${email} sudah ada`);
  } else {
    userId = generateRandomString(32);
    await client.query(
      'INSERT INTO "user" (id, name, email, "updatedAt") VALUES ($1, $2, $3, now())',
      [userId, name, email],
    );
    console.log(`user  ${email} dibuat`);
  }

  // Samakan role (idempoten) — akun lama yang belum punya role ikut terselaraskan.
  await client.query('UPDATE "user" SET role = $1 WHERE id = $2 AND role <> $1', [role, userId]);

  const acc = await client.query(
    'SELECT id, password FROM "account" WHERE "userId" = $1 AND "providerId" = $2',
    [userId, "credential"],
  );
  const stored = acc.rows[0]?.password;
  if (stored && (await verifyPassword({ hash: stored, password }))) {
    console.log("  pass  sudah cocok");
    return userId;
  }
  const hash = await hashPassword(password);
  if (stored) {
    await client.query('UPDATE "account" SET password = $1, "updatedAt" = now() WHERE id = $2', [
      hash,
      acc.rows[0].id,
    ]);
    console.log("  pass  diselaraskan");
  } else {
    await client.query(
      'INSERT INTO "account" (id, "accountId", "providerId", "userId", password, "updatedAt") VALUES ($1, $2, $3, $4, $5, now())',
      [generateRandomString(32), userId, "credential", userId, hash],
    );
    console.log("  pass  dibuat");
  }
  return userId;
}

export async function ensureCategory(client, { slug, name, description = null }) {
  const inserted = await client.query(
    `INSERT INTO "category" (id, slug, name, description)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (slug) DO NOTHING
     RETURNING id`,
    [randomUUID(), slug, name, description],
  );
  if (inserted.rows.length) {
    console.log(`kat   ${slug} dibuat`);
    return { id: inserted.rows[0].id, inserted: true };
  }
  const found = await client.query('SELECT id FROM "category" WHERE slug = $1', [slug]);
  console.log(`kat   ${slug} sudah ada`);
  return { id: found.rows[0].id, inserted: false };
}

export async function ensureArticle(client, article, { authorId, categoryId }) {
  const inserted = await client.query(
    `INSERT INTO "article"
       (id, slug, title, summary, content, "readCount", "authorId", "categoryId", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     ON CONFLICT (slug) DO NOTHING
     RETURNING id`,
    [
      randomUUID(),
      article.slug,
      article.title,
      article.summary,
      article.content,
      article.readCount,
      authorId,
      categoryId,
      article.createdAt,
      article.updatedAt,
    ],
  );
  const created = inserted.rows.length > 0;
  console.log(`art   ${article.slug} ${created ? "dibuat" : "sudah ada"}`);
  return created;
}

export async function seedCategoriesAndArticles(client, authorId) {
  const categoryIds = new Map();
  let categoriesInserted = 0;
  for (const category of CATEGORIES) {
    const { id, inserted } = await ensureCategory(client, category);
    categoryIds.set(category.slug, id);
    if (inserted) categoriesInserted += 1;
  }

  let articlesInserted = 0;
  for (const article of ARTICLES) {
    const categoryId = categoryIds.get(article.categorySlug);
    if (!categoryId) {
      throw new Error(`Kategori "${article.categorySlug}" untuk artikel "${article.slug}" tidak ditemukan`);
    }
    if (await ensureArticle(client, article, { authorId, categoryId })) {
      articlesInserted += 1;
    }
  }

  return { categoriesInserted, articlesInserted };
}

// Baca ulang dari database dan buktikan hash-nya benar-benar diterima
// verifikator Better Auth, bukan hanya hash yang baru saja kita hitung.
async function verifyStored(client) {
  const rows = await client.query(
    `SELECT u.email, a.password
       FROM "user" u
       JOIN "account" a ON a."userId" = u.id
      WHERE a."providerId" = 'credential'`,
  );
  let failed = 0;
  for (const row of rows.rows) {
    const expected = USERS.find((u) => u.email === row.email)?.password;
    let ok = false;
    if (expected && row.password) {
      try {
        ok = await verifyPassword({ hash: row.password, password: expected });
      } catch {
        ok = false;
      }
    }
    console.log(`cek   ${row.email}: ${ok ? "OK" : "GAGAL"}`);
    if (!ok) failed++;
  }

  const catRes = await client.query(
    'SELECT COUNT(*)::int AS total FROM "category" WHERE slug = ANY($1::text[])',
    [CATEGORIES.map((c) => c.slug)],
  );
  const artRes = await client.query(
    'SELECT COUNT(*)::int AS total FROM "article" WHERE slug = ANY($1::text[])',
    [ARTICLES.map((a) => a.slug)],
  );
  const catTotal = catRes.rows[0].total;
  const artTotal = artRes.rows[0].total;
  const contentOk = catTotal === CATEGORIES.length && artTotal === ARTICLES.length;
  console.log(`cek   kategori=${catTotal}/${CATEGORIES.length}, artikel=${artTotal}/${ARTICLES.length}: ${contentOk ? "OK" : "GAGAL"}`);
  if (!contentOk) failed++;

  return failed;
}

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  try {
    if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL belum di-set di .env");
    await client.connect();
    const userIds = new Map();
    for (const user of USERS) {
      userIds.set(user.email, await ensureUser(client, user));
    }
    const adminId = userIds.get(ADMIN_EMAIL);
    await seedCategoriesAndArticles(client, adminId);

    const failed = await verifyStored(client);
    if (failed) {
      console.error(`${failed} pemeriksaan tidak lolos verifikasi`);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

// Guard entrypoint agar fungsi seed bisa diimpor untuk uji idempotensi tanpa koneksi DB.
const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  await main();
}
