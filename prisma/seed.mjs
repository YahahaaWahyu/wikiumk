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
import {
  ARTICLES,
  CATEGORIES,
  FORUM_CATEGORIES,
  FORUM_COMMUNITIES,
  FORUM_COMMENTS,
  FORUM_MEMBERSHIPS,
  FORUM_POSTS,
} from "./seed-data.mjs";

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

export async function ensureForumCategory(client, { slug, name }) {
  const inserted = await client.query(
    `INSERT INTO "forum_category" (id, slug, name)
     VALUES ($1, $2, $3)
     ON CONFLICT (slug) DO NOTHING
     RETURNING id`,
    [randomUUID(), slug, name],
  );
  if (inserted.rows.length) {
    console.log(`flair ${slug} dibuat`);
    return { id: inserted.rows[0].id, inserted: true };
  }
  const found = await client.query('SELECT id FROM "forum_category" WHERE slug = $1', [slug]);
  console.log(`flair ${slug} sudah ada`);
  return { id: found.rows[0].id, inserted: false };
}

export async function ensureForumCommunity(client, { slug, name, description, rules }) {
  const inserted = await client.query(
    `INSERT INTO "forum_community" (id, slug, name, description, rules)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (slug) DO NOTHING
     RETURNING id`,
    [randomUUID(), slug, name, description, rules],
  );
  if (inserted.rows.length) {
    console.log(`f/    ${slug} dibuat`);
    return { id: inserted.rows[0].id, inserted: true };
  }
  const found = await client.query('SELECT id FROM "forum_community" WHERE slug = $1', [slug]);
  console.log(`f/    ${slug} sudah ada`);
  return { id: found.rows[0].id, inserted: false };
}

export async function ensureForumPost(client, post, { authorId, communityId, categoryId }) {
  const inserted = await client.query(
    `INSERT INTO "forum_post"
       (id, title, content, "authorId", "communityId", "categoryId", score, "createdAt", "updatedAt")
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (id) DO NOTHING
     RETURNING id`,
    [
      post.id,
      post.title,
      post.content,
      authorId,
      communityId,
      categoryId ?? null,
      post.score,
      post.createdAt,
      post.createdAt,
    ],
  );
  const created = inserted.rows.length > 0;
  console.log(`fpost ${post.id} ${created ? "dibuat" : "sudah ada"}`);
  return created;
}

export async function ensureForumComment(client, comment, { authorId }) {
  const inserted = await client.query(
    `INSERT INTO "forum_comment" (id, "postId", "authorId", "parentId", content, "createdAt")
     VALUES ($1, $2, $3, $4, $5, $6)
     ON CONFLICT (id) DO NOTHING
     RETURNING id`,
    [comment.id, comment.postId, authorId, comment.parentId, comment.content, comment.createdAt],
  );
  const created = inserted.rows.length > 0;
  console.log(`fcmt  ${comment.id} ${created ? "dibuat" : "sudah ada"}`);
  return created;
}

export async function ensureForumMembership(client, { communityId, userId }) {
  const inserted = await client.query(
    `INSERT INTO "forum_community_member" (id, "communityId", "userId")
     VALUES ($1, $2, $3)
     ON CONFLICT ("communityId", "userId") DO NOTHING
     RETURNING id`,
    [randomUUID(), communityId, userId],
  );
  return inserted.rows.length > 0;
}

export async function seedForum(client, { adminId, userIds }) {
  const categoryIds = new Map();
  for (const category of FORUM_CATEGORIES) {
    const { id } = await ensureForumCategory(client, category);
    categoryIds.set(category.slug, id);
  }

  const communityIds = new Map();
  for (const community of FORUM_COMMUNITIES) {
    const { id } = await ensureForumCommunity(client, community);
    communityIds.set(community.slug, id);
  }

  let postsInserted = 0;
  for (const post of FORUM_POSTS) {
    const communityId = communityIds.get(post.communitySlug);
    const categoryId = categoryIds.get(post.categorySlug);
    if (!communityId || !categoryId) {
      throw new Error(
        `Relasi forum untuk postingan "${post.id}" tidak ditemukan (${post.communitySlug}/${post.categorySlug})`,
      );
    }
    if (await ensureForumPost(client, post, { authorId: adminId, communityId, categoryId })) {
      postsInserted += 1;
    }
  }

  let commentsInserted = 0;
  for (const comment of FORUM_COMMENTS) {
    if (await ensureForumComment(client, comment, { authorId: adminId })) commentsInserted += 1;
  }

  let membershipsInserted = 0;
  for (const membership of FORUM_MEMBERSHIPS) {
    const communityId = communityIds.get(membership.communitySlug);
    const userId = userIds.get(membership.user);
    if (!communityId || !userId) {
      throw new Error(`Keanggotaan forum ${membership.user} di ${membership.communitySlug} tidak valid`);
    }
    if (await ensureForumMembership(client, { communityId, userId })) membershipsInserted += 1;
  }

  return { postsInserted, commentsInserted, membershipsInserted };
}

// Baca ulang dari database dan buktikan hash-nya benar-benar diterima
// verifikator Better Auth, bukan hanya hash yang baru saja kita hitung.
// Hanya akun seed yang diverifikasi, akun uji lain yang tersebar di database
// bukan tanggung jawab berkas ini.
async function verifyStored(client) {
  const rows = await client.query(
    `SELECT u.email, a.password
       FROM "user" u
       JOIN "account" a ON a."userId" = u.id
      WHERE a."providerId" = 'credential'
        AND u.email = ANY($1::text[])`,
    [USERS.map((u) => u.email)],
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

  const forumRes = await client.query(
    `SELECT
       (SELECT COUNT(*)::int FROM "forum_category" WHERE slug = ANY($1::text[])) AS category,
       (SELECT COUNT(*)::int FROM "forum_community" WHERE slug = ANY($2::text[])) AS community,
       (SELECT COUNT(*)::int FROM "forum_post" WHERE id = ANY($3::text[])) AS post,
       (SELECT COUNT(*)::int FROM "forum_comment" WHERE id = ANY($4::text[])) AS comment`,
    [
      FORUM_CATEGORIES.map((c) => c.slug),
      FORUM_COMMUNITIES.map((c) => c.slug),
      FORUM_POSTS.map((p) => p.id),
      FORUM_COMMENTS.map((c) => c.id),
    ],
  );
  const f = forumRes.rows[0];
  const forumOk =
    f.category === FORUM_CATEGORIES.length &&
    f.community === FORUM_COMMUNITIES.length &&
    f.post === FORUM_POSTS.length &&
    f.comment === FORUM_COMMENTS.length;
  console.log(
    `cek   forum flair=${f.category}/${FORUM_CATEGORIES.length}, komunitas=${f.community}/${FORUM_COMMUNITIES.length}, postingan=${f.post}/${FORUM_POSTS.length}, komentar=${f.comment}/${FORUM_COMMENTS.length}: ${forumOk ? "OK" : "GAGAL"}`,
  );
  if (!forumOk) failed++;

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
    const forum = await seedForum(client, { adminId, userIds });
    console.log(
      `forum postingan=${forum.postsInserted}, komentar=${forum.commentsInserted}, keanggotaan=${forum.membershipsInserted} baru`,
    );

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
