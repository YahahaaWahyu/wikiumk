// Uji integrasi, regresi, dan keamanan endpoint serta halaman SSR forum dan profil.
// Jalankan terhadap server hidup yang memakai database seed
// BASE_URL=http://localhost:3000 node scripts/forum-integration-security.test.mjs
import "dotenv/config";
import assert from "node:assert/strict";
import { Client } from "pg";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let lulus = 0;
const ok = (nama) => {
  lulus += 1;
  console.log(`ok ${lulus} ${nama}`);
};

async function masuk(email, password) {
  const r = await fetch(`${BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ email, password }),
  });
  assert.ok(r.ok, `masuk ${email} gagal ${r.status}`);
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
  assert.ok(cookie, "cookie sesi kosong");
  return cookie;
}

function kirim(path, { method = "POST", body, cookie, origin = BASE } = {}) {
  return fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(origin !== null ? { origin } : {}),
      ...(cookie ? { cookie } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

const studentCookie = await masuk("student@dev.com", "student123");
const createdPostIds = [];
const createdCommunitySlugs = [];

try {
  // 1. Integrasi tulis postingan, komentar induk, balasan bertingkat, dan audit anonimitas.
  {
    const postRes = await kirim("/api/forum/posts", {
      cookie: studentCookie,
      body: {
        title: "Uji Integrasi Forum Aman",
        content: "<script>alert(1)</script> Konten diskusi uji integrasi.",
        community: "informatika",
        category: "diskusi",
      },
    });
    assert.equal(postRes.status, 201, `buat postingan ${postRes.status}`);
    const postBody = await postRes.json();
    const postId = postBody.data.id;
    createdPostIds.push(postId);
    assert.equal(postBody.data.score, 0);
    assert.equal("authorId" in postBody.data, false);

    const cmt1Res = await kirim(`/api/forum/posts/${postId}/comments`, {
      cookie: studentCookie,
      body: { content: "Komentar tingkat satu uji integrasi" },
    });
    assert.equal(cmt1Res.status, 201);
    const cmt1Id = (await cmt1Res.json()).data.id;

    const cmt2Res = await kirim(`/api/forum/posts/${postId}/comments`, {
      cookie: studentCookie,
      body: { content: "Balasan tingkat dua uji integrasi", parentId: cmt1Id },
    });
    assert.equal(cmt2Res.status, 201);

    const detailText = await (await kirim(`/api/forum/posts/${postId}`, { method: "GET" })).text();
    const commentsText = await (
      await kirim(`/api/forum/posts/${postId}/comments`, { method: "GET" })
    ).text();
    for (const raw of [detailText, commentsText]) {
      for (const secret of ["authorId", "userId", "student@dev.com", "admin@dev.com"]) {
        assert.equal(raw.includes(secret), false, `${secret} bocor di respons baca`);
      }
    }
    assert.equal(JSON.parse(commentsText).data.length, 2);
    ok("integrasi buat postingan, komentar, dan balasan tanpa kebocoran penulis");
  }

  // 2. Integrasi alur suara +1, -1, batal (0), dan sinkronisasi state pengguna.
  {
    const postId = createdPostIds[0];
    const vUp = await kirim(`/api/forum/posts/${postId}/vote`, {
      cookie: studentCookie,
      body: { value: 1 },
    });
    assert.equal(vUp.status, 200);
    assert.deepEqual((await vUp.json()).data, { score: 1, userVote: 1 });

    const detailAuth = await (
      await kirim(`/api/forum/posts/${postId}`, { method: "GET", cookie: studentCookie })
    ).json();
    assert.equal(detailAuth.data.userVote, 1);

    const vDown = await kirim(`/api/forum/posts/${postId}/vote`, {
      cookie: studentCookie,
      body: { value: -1 },
    });
    assert.deepEqual((await vDown.json()).data, { score: -1, userVote: -1 });

    const vClear = await kirim(`/api/forum/posts/${postId}/vote`, {
      cookie: studentCookie,
      body: { value: 0 },
    });
    assert.deepEqual((await vClear.json()).data, { score: 0, userVote: 0 });
    ok("integrasi vote +1, -1, dan batal 0 menjaga delta skor");
  }

  // 3. Integrasi buat komunitas dan regresi keluar komunitas bersamaan (konkuren).
  {
    const slug = `uji-int-${Date.now().toString(36)}`;
    const createRes = await kirim("/api/forum/communities", {
      cookie: studentCookie,
      body: {
        name: "Komunitas Uji",
        slug,
        description: "Deskripsi komunitas uji integrasi forum mahasiswa.",
        rules: ["Gunakan bahasa sopan."],
      },
    });
    assert.equal(createRes.status, 201, `buat komunitas ${createRes.status}`);
    createdCommunitySlugs.push(slug);
    const created = await createRes.json();
    assert.equal(created.data.joined, true);
    assert.equal(created.data.memberCount, 1);

    // Dua permintaan keluar bersamaan tidak boleh gagal 500 (regresi temuan 3).
    const [r1, r2] = await Promise.all([
      kirim(`/api/forum/communities/${slug}/join`, { cookie: studentCookie }),
      kirim(`/api/forum/communities/${slug}/join`, { cookie: studentCookie }),
    ]);
    assert.ok(r1.status === 200 && r2.status === 200, `status konkuren ${r1.status}/${r2.status}`);
    ok("integrasi komunitas dan regresi keluar konkuren bebas galat 500");
  }

  // 4. Regresi SSR sesi pengguna pada halaman forum dan komunitas (temuan 1).
  {
    const ssrCommunity = await fetch(`${BASE}/f/informatika`, {
      headers: { cookie: studentCookie },
    });
    assert.equal(ssrCommunity.status, 200);
    const html = await ssrCommunity.text();
    assert.ok(html.includes(">Keluar<"), "SSR /f/informatika lupa status gabung pengguna");
    ok("regresi SSR /f/informatika menampilkan status Keluar untuk anggota");
  }

  // 5. Uji keamanan batas peran, CSRF di seluruh endpoint tulis, injeksi query, dan JSON rusak.
  {
    const adminAttempt = await kirim("/api/articles", {
      cookie: studentCookie,
      body: {
        title: "Coba Tulis Mahasiswa",
        category: "akademik",
        summary: "Uji",
        content: "Isi",
      },
    });
    assert.equal(adminAttempt.status, 403, `role USER pada /api/articles → ${adminAttempt.status}`);

    const badSessionRes = await kirim("/api/auth/list-sessions", { method: "GET" });
    assert.equal(badSessionRes.status, 401);

    const csrfTargets = [
      ["/api/profile", { name: "CSRF" }],
      ["/api/forum/posts", { title: "CSRF", content: "CSRF", community: "kampus" }],
      ["/api/forum/posts/post-krs-semester-genap/comments", { content: "CSRF" }],
      ["/api/forum/posts/post-krs-semester-genap/vote", { value: 1 }],
      ["/api/forum/communities", { name: "CSRF", slug: "csrf-uji", description: "Deskripsi CSRF panjang." }],
      ["/api/forum/communities/informatika/join", undefined],
    ];
    for (const [path, body] of csrfTargets) {
      const noOrigin = await kirim(path, { cookie: studentCookie, body, origin: null });
      assert.equal(noOrigin.status, 403, `tanpa origin ${path} → ${noOrigin.status}`);
      const wrongOrigin = await kirim(path, {
        cookie: studentCookie,
        body,
        origin: "https://evil.example",
      });
      assert.equal(wrongOrigin.status, 403, `origin asing ${path} → ${wrongOrigin.status}`);
    }

    const sqliRes = await kirim("/api/forum/posts?category=' OR '1'='1&sort=latest", { method: "GET" });
    assert.equal(sqliRes.status, 200);
    assert.equal((await sqliRes.json()).data.length, 0);

    const protoSort = await kirim("/api/forum/posts?sort=__proto__", { method: "GET" });
    assert.equal(protoSort.status, 400);

    const badPage = await kirim("/api/forum/posts?page=-1&perPage=999", { method: "GET" });
    assert.equal(badPage.status, 400);

    const rawJsonErr = await fetch(`${BASE}/api/profile`, {
      method: "POST",
      headers: { "content-type": "application/json", origin: BASE, cookie: studentCookie },
      body: "{json-rusak",
    });
    assert.equal(rawJsonErr.status, 400);
    ok("keamanan batas role admin, CSRF di 6 endpoint, SQLi query, dan JSON rusak");
  }
} finally {
  if (process.env.DATABASE_URL && (createdPostIds.length > 0 || createdCommunitySlugs.length > 0)) {
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      if (createdPostIds.length > 0) {
        await client.query('DELETE FROM "forum_post" WHERE id = ANY($1::text[])', [createdPostIds]);
      }
      if (createdCommunitySlugs.length > 0) {
        await client.query('DELETE FROM "forum_community" WHERE slug = ANY($1::text[])', [
          createdCommunitySlugs,
        ]);
      }
    } finally {
      await client.end();
    }
  }
}

console.log(`\nTOTAL: ${lulus} pemeriksaan lulus ✓`);
