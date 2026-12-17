// Uji integritas data dan idempotensi seed forum tanpa koneksi database.
import test from "node:test";
import assert from "node:assert/strict";
import {
  FORUM_CATEGORIES,
  FORUM_COMMUNITIES,
  FORUM_COMMENTS,
  FORUM_MEMBERSHIPS,
  FORUM_POSTS,
} from "../prisma/seed-data.mjs";
import { seedForum } from "../prisma/seed.mjs";

test("integritas relasi dan batas panjang data seed forum", () => {
  const catSlugs = new Set(FORUM_CATEGORIES.map((c) => c.slug));
  const comSlugs = new Set(FORUM_COMMUNITIES.map((c) => c.slug));
  assert.equal(catSlugs.size, FORUM_CATEGORIES.length);
  assert.equal(comSlugs.size, FORUM_COMMUNITIES.length);

  for (const c of FORUM_COMMUNITIES) {
    assert.match(c.slug, /^[a-z0-9][a-z0-9-]{1,31}$/);
    assert.ok(c.rules.length <= 8);
  }

  const postIds = new Set();
  for (const p of FORUM_POSTS) {
    assert.ok(!postIds.has(p.id), `id postingan duplikat: ${p.id}`);
    postIds.add(p.id);
    assert.ok(comSlugs.has(p.communitySlug), `komunitas tidak dikenal: ${p.communitySlug}`);
    assert.ok(catSlugs.has(p.categorySlug), `kategori tidak dikenal: ${p.categorySlug}`);
    assert.ok(p.title.length >= 1 && p.title.length <= 200);
    assert.ok(p.content.length >= 1 && p.content.length <= 10000);
  }

  const commentPost = new Map();
  for (const c of FORUM_COMMENTS) {
    assert.ok(postIds.has(c.postId), `komentar merujuk postingan tidak ada: ${c.postId}`);
    assert.ok(c.content.length >= 1 && c.content.length <= 2000);
    commentPost.set(c.id, c.postId);
  }
  for (const c of FORUM_COMMENTS) {
    if (c.parentId) {
      assert.equal(
        commentPost.get(c.parentId),
        c.postId,
        `parentId ${c.parentId} beda postingan`,
      );
    }
  }
  for (const m of FORUM_MEMBERSHIPS) {
    assert.ok(comSlugs.has(m.communitySlug));
  }
});

test("seedForum idempoten tanpa menimpa perubahan yang sudah ada", async () => {
  const categories = new Map();
  const communities = new Map();
  const posts = new Map();
  const comments = new Map();
  const memberships = new Set();

  const fakeClient = {
    async query(sql, params) {
      if (sql.includes('INSERT INTO "forum_category"')) {
        const [id, slug, name] = params;
        if (categories.has(slug)) return { rows: [] };
        categories.set(slug, { id, slug, name });
        return { rows: [{ id }] };
      }
      if (sql.includes('SELECT id FROM "forum_category"')) {
        const row = categories.get(params[0]);
        return { rows: row ? [{ id: row.id }] : [] };
      }
      if (sql.includes('INSERT INTO "forum_community"')) {
        const [id, slug, name, description, rules] = params;
        if (communities.has(slug)) return { rows: [] };
        communities.set(slug, { id, slug, name, description, rules });
        return { rows: [{ id }] };
      }
      if (sql.includes('SELECT id FROM "forum_community"')) {
        const row = communities.get(params[0]);
        return { rows: row ? [{ id: row.id }] : [] };
      }
      if (sql.includes('INSERT INTO "forum_post"')) {
        const [id, title, content, authorId, communityId, categoryId, score] = params;
        if (posts.has(id)) return { rows: [] };
        posts.set(id, { id, title, content, authorId, communityId, categoryId, score });
        return { rows: [{ id }] };
      }
      if (sql.includes('INSERT INTO "forum_comment"')) {
        const [id, postId, authorId, parentId, content] = params;
        if (comments.has(id)) return { rows: [] };
        comments.set(id, { id, postId, authorId, parentId, content });
        return { rows: [{ id }] };
      }
      if (sql.includes('INSERT INTO "forum_community_member"')) {
        const [, communityId, userId] = params;
        const key = `${communityId}:${userId}`;
        if (memberships.has(key)) return { rows: [] };
        memberships.add(key);
        return { rows: [{ id: key }] };
      }
      throw new Error(`Query tak terduga: ${sql}`);
    },
  };

  const userIds = new Map([["student@dev.com", "student-1"]]);
  const first = await seedForum(fakeClient, { adminId: "admin-1", userIds });
  assert.deepEqual(first, {
    postsInserted: FORUM_POSTS.length,
    commentsInserted: FORUM_COMMENTS.length,
    membershipsInserted: FORUM_MEMBERSHIPS.length,
  });

  posts.get("post-krs-semester-genap").title = "Judul Diubah Pengguna";
  const second = await seedForum(fakeClient, { adminId: "admin-1", userIds });
  assert.deepEqual(second, { postsInserted: 0, commentsInserted: 0, membershipsInserted: 0 });
  assert.equal(posts.get("post-krs-semester-genap").title, "Judul Diubah Pengguna");
});
