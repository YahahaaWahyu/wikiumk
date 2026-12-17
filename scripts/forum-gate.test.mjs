// Uji gerbang endpoint forum. Butuh server dev hidup + akun seed:
// BASE_URL=http://localhost:3000 node scripts/forum-gate.test.mjs
//
// Uji ini hanya memakai jalur penolakan (401, 403, 400, 404, 409) dan baca
// publik supaya tidak menanam data uji yang tampil di feed. Jalur sukses
// tulis diuji manual lewat permintaan HTTP pada sesi pengembangan.
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const ORIGIN = { origin: BASE };
let lulus = 0;
const ok = (nama) => {
  lulus += 1;
  console.log(`ok ${lulus} ${nama}`);
};

const masuk = async (email, password) => {
  const r = await fetch(`${BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", ...ORIGIN },
    body: JSON.stringify({ email, password }),
  });
  assert.ok(r.ok, `masuk gagal: ${r.status}`);
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
  assert.ok(cookie, "respons tanpa cookie sesi");
  return cookie;
};

const kirim = (path, { method = "POST", body, cookie, origin = BASE } = {}) =>
  fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { "content-type": "application/json" } : {}),
      ...(origin ? { origin } : {}),
      ...(cookie ? { cookie } : {}),
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

// 1. GET kategori flair terbuka dan berbentuk benar.
{
  const r = await kirim("/api/forum/categories", { method: "GET" });
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.success, true);
  assert.equal(body.data.length, 4, `jumlah flair ${body.data.length}`);
  for (const item of body.data) {
    assert.equal(typeof item.slug, "string");
    assert.equal(typeof item.name, "string");
    assert.equal(typeof item.postCount, "number");
  }
  ok("GET categories → 200 dengan 4 flair");
}

// 2. GET komunitas terbuka, tamu tidak pernah ditandai sudah bergabung.
{
  const r = await kirim("/api/forum/communities", { method: "GET" });
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.success, true);
  assert.equal(body.data.length, 4, `jumlah komunitas ${body.data.length}`);
  for (const item of body.data) {
    assert.equal(item.joined, false, `${item.slug} joined ${item.joined}`);
    assert.equal(typeof item.memberCount, "number");
    assert.equal(typeof item.rules, "object");
  }
  ok("GET communities tanpa sesi → 200 dengan joined false");
}

// 3. GET daftar postingan terbuka dan tidak pernah membocorkan identitas.
{
  const r = await kirim("/api/forum/posts?sort=top", { method: "GET" });
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.success, true);
  assert.equal(body.data.length, 6, `jumlah postingan ${body.data.length}`);
  assert.equal(typeof body.pagination.total, "number");
  assert.equal(body.data[0].title.length > 0, true);
  assert.equal(body.data[0].score >= body.data[5].score, true, "sort=top tidak menurun");
  ok("GET posts → 200 dengan pagination dan urutan sort");
}

// 4. GET detail postingan 200 untuk id seed dan 404 untuk id ngawur.
{
  const ada = await kirim("/api/forum/posts/post-krs-semester-genap", { method: "GET" });
  assert.equal(ada.status, 200, `status ${ada.status}`);
  const body = await ada.json();
  assert.equal(body.data.communitySlug, "informatika");

  const hilang = await kirim("/api/forum/posts/tidak-ada", { method: "GET" });
  assert.equal(hilang.status, 404, `status ${hilang.status}`);
  ok("GET detail → 200 untuk id seed, 404 untuk id ngawur");
}

// 5. GET komentar terbuka dan datar, tanpa identitas penulis.
{
  const r = await kirim("/api/forum/posts/post-krs-semester-genap/comments", { method: "GET" });
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.success, true);
  assert.equal(body.data.length, 4, `jumlah komentar ${body.data.length}`);
  for (const item of body.data) {
    assert.equal(item.postId, "post-krs-semester-genap");
    assert.equal("authorId" in item, false, "authorId bocor di komentar");
  }
  ok("GET comments → 200 datar tanpa identitas penulis");
}

// 6. Semua operasi tulis menolak tamu dengan 401.
{
  const kasus = [
    ["/api/forum/posts", { title: "Uji", content: "Uji", community: "kampus" }],
    ["/api/forum/posts/post-krs-semester-genap/comments", { content: "Uji" }],
    ["/api/forum/posts/post-krs-semester-genap/vote", { value: 1 }],
    ["/api/forum/communities", { name: "Uji", slug: "uji", description: "Deskripsi uji cukup panjang." }],
  ];
  for (const [path, body] of kasus) {
    const r = await kirim(path, { body });
    assert.equal(r.status, 401, `${path} anon → ${r.status}`);
  }
  const join = await kirim("/api/forum/communities/informatika/join", { body: undefined });
  assert.equal(join.status, 401, `join anon → ${join.status}`);
  ok("lima operasi tulis anon → 401");
}

// 7. Login tanpa Origin atau Origin salah ditolak 403.
{
  const cookie = await masuk("student@dev.com", "student123");
  const tanpaOrigin = await kirim("/api/forum/posts", {
    body: { title: "Uji", content: "Uji", community: "kampus" },
    cookie,
    origin: null,
  });
  assert.equal(tanpaOrigin.status, 403, `tanpa origin → ${tanpaOrigin.status}`);

  const originSalah = await kirim("/api/forum/posts", {
    body: { title: "Uji", content: "Uji", community: "kampus" },
    cookie,
    origin: "http://contoh.invalid",
  });
  assert.equal(originSalah.status, 403, `origin salah → ${originSalah.status}`);
  ok("login tanpa origin dan origin salah → 403");
}

// 8. Input tidak valid ditolak 400 dengan pesan yang jelas.
{
  const cookie = await masuk("student@dev.com", "student123");
  const judulKosong = await kirim("/api/forum/posts", {
    body: { title: "", content: "Uji", community: "kampus" },
    cookie,
  });
  assert.equal(judulKosong.status, 400, `judul kosong → ${judulKosong.status}`);
  assert.ok((await judulKosong.json()).message, "400 tanpa message");

  const voteSalah = await kirim("/api/forum/posts/post-krs-semester-genap/vote", {
    body: { value: 9 },
    cookie,
  });
  assert.equal(voteSalah.status, 400, `vote 9 → ${voteSalah.status}`);

  const slugJelex = await kirim("/api/forum/communities", {
    body: { name: "Uji Slug", slug: "Tidak Valid!", description: "Deskripsi uji cukup panjang." },
    cookie,
  });
  assert.equal(slugJelex.status, 400, `slug jelek → ${slugJelex.status}`);
  ok("input tidak valid → 400");
}

// 9. Id yang tidak ada ditolak 404 pada operasi tulis.
{
  const cookie = await masuk("student@dev.com", "student123");
  const vote = await kirim("/api/forum/posts/tidak-ada/vote", { body: { value: 1 }, cookie });
  assert.equal(vote.status, 404, `vote id ngawur → ${vote.status}`);

  const komentar = await kirim("/api/forum/posts/tidak-ada/comments", {
    body: { content: "Uji" },
    cookie,
  });
  assert.equal(komentar.status, 404, `komentar id ngawur → ${komentar.status}`);

  const balasanLintas = await kirim("/api/forum/posts/post-jam-buka-perpus/comments", {
    body: { content: "Uji", parentId: "cmt-1" },
    cookie,
  });
  assert.equal(balasanLintas.status, 404, `parentId lintas postingan → ${balasanLintas.status}`);

  const join = await kirim("/api/forum/communities/tidak-ada/join", { body: undefined, cookie });
  assert.equal(join.status, 404, `join id ngawur → ${join.status}`);
  ok("vote, komentar, parentId lintas, dan join yang tidak ada → 404");
}

// 10. Slug komunitas yang sudah terpakai ditolak 409.
{
  const cookie = await masuk("student@dev.com", "student123");
  const r = await kirim("/api/forum/communities", {
    body: {
      name: "Teknik Informatika",
      slug: "informatika",
      description: "Deskripsi uji cukup panjang untuk lolos validasi.",
    },
    cookie,
  });
  assert.equal(r.status, 409, `status ${r.status}`);
  assert.ok((await r.json()).message, "409 tanpa message");
  ok("slug komunitas terpakai → 409");
}

// 11. Seluruh respons baca publik tidak memuat identitas penulis.
{
  const paths = [
    "/api/forum/posts?sort=latest",
    "/api/forum/posts/post-krs-semester-genap",
    "/api/forum/posts/post-krs-semester-genap/comments",
    "/api/forum/communities",
  ];
  for (const path of paths) {
    const text = await (await kirim(path, { method: "GET" })).text();
    for (const terlarang of ["authorId", '"email"', "userId", '"author"']) {
      assert.equal(text.includes(terlarang), false, `${terlarang} bocor di ${path}`);
    }
  }
  ok("respons baca publik bebas identitas penulis");
}

console.log(`\nTOTAL: ${lulus} pemeriksaan lulus ✓`);
