// Uji gerbang endpoint kategori. Butuh server dev hidup + akun seed:
// BASE_URL=http://localhost:3000 node scripts/category-gate.test.mjs
//
// Pemeriksaan menutup Acceptance Criteria SCRUM-15, yaitu tambah, ubah nama,
// dan hapus kategori ditambah penghalang hapus untuk kategori berisi artikel.
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let lulus = 0;
const ok = (nama) => {
  lulus += 1;
  console.log(`ok ${lulus} ${nama}`);
};

const masuk = async (email, password) => {
  const r = await fetch(`${BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ email, password }),
  });
  assert.ok(r.ok, `masuk gagal: ${r.status}`);
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
  assert.ok(cookie, "respons tanpa cookie sesi");
  return cookie;
};

const kirim = (method, cookie, origin, body) =>
  fetch(`${BASE}/api/categories`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(origin ? { origin } : {}),
      ...(cookie ? { cookie } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

const ubah = (slug, method, cookie, origin, body) =>
  fetch(`${BASE}/api/categories/${encodeURIComponent(slug)}`, {
    method,
    headers: {
      "content-type": "application/json",
      ...(origin ? { origin } : {}),
      ...(cookie ? { cookie } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

const daftarKategori = async () => {
  const r = await fetch(`${BASE}/api/categories`);
  assert.ok(r.ok, `daftar kategori gagal: ${r.status}`);
  const body = await r.json();
  return body.data;
};

let cookieAdmin = "";
const slugUji = `uji-kategori-${Date.now().toString(36)}`;
let slugDibuat = "";

try {
  // 1. Tanpa sesi → 401 dan tanpa Origin → 403, bukan 500.
  {
    const tanpaSesi = await kirim("POST", "", BASE, { name: "Tanpa Sesi" });
    assert.equal(tanpaSesi.status, 401, `status tanpa sesi ${tanpaSesi.status}`);
    const bodyT = await tanpaSesi.json();
    assert.equal(bodyT.success, false);
    assert.ok(bodyT.message, "respons 401 tanpa message");

    cookieAdmin = await masuk("admin@dev.com", "admin123");
    const originSalah = await kirim("POST", cookieAdmin, "http://contoh.invalid", {
      name: "Origin Salah",
    });
    assert.equal(originSalah.status, 403, `status origin salah ${originSalah.status}`);
    ok("tanpa sesi → 401 dan origin salah → 403");
  }

  // 2. Input salah → 400 dengan pesan, bukan 500.
  {
    for (const body of [{ name: "" }, { name: "   " }, { name: 123 }, { name: "a".repeat(51) }]) {
      const r = await kirim("POST", cookieAdmin, BASE, body);
      assert.equal(r.status, 400, `status ${JSON.stringify(body)} = ${r.status}`);
      const b = await r.json();
      assert.equal(b.success, false);
      assert.ok(b.message, "respons 400 tanpa message");
    }
    ok("nama kosong, nama angka, dan nama 51 karakter → 400");
  }

  // 3. Admin menambah kategori → 201 dengan nama dan slug.
  {
    const r = await kirim("POST", cookieAdmin, BASE, { name: `Uji Kategori ${slugUji}` });
    assert.equal(r.status, 201, `status tambah ${r.status}`);
    const body = await r.json();
    assert.equal(body.success, true);
    assert.equal(body.data.name, `Uji Kategori ${slugUji}`);
    assert.ok(body.data.slug, "respons tanpa slug");
    slugDibuat = body.data.slug;
    ok("admin menambah kategori → 201 dengan nama dan slug");
  }

  // 4. Kategori ganda (slug bentrok) → 409, bukan 500.
  {
    const r = await kirim("POST", cookieAdmin, BASE, { name: `Uji Kategori ${slugUji}` });
    assert.equal(r.status, 409, `status kategori ganda ${r.status}`);
    const body = await r.json();
    assert.equal(body.success, false);
    assert.ok(body.message, "respons 409 tanpa message");
    ok("kategori ganda → 409");
  }

  // 5. Bukan admin → 403.
  {
    const cookieStudent = await masuk("student@dev.com", "student123");
    const r = await kirim("POST", cookieStudent, BASE, { name: "Dari Mahasiswa" });
    assert.equal(r.status, 403, `status bukan admin ${r.status}`);
    ok("mahasiswa menambah kategori → 403");
  }

  // 6. Ubah nama → 200, nama baru terbaca, slug tetap.
  {
    const r = await ubah(slugDibuat, "PATCH", cookieAdmin, BASE, { name: `Renamed ${slugUji}` });
    assert.equal(r.status, 200, `status ubah ${r.status}`);
    const body = await r.json();
    assert.equal(body.data.name, `Renamed ${slugUji}`);
    assert.equal(body.data.slug, slugDibuat, "slug berubah saat nama diubah");
    const daftar = await daftarKategori();
    assert.ok(daftar.some((k) => k.slug === slugDibuat), "kategori tidak ada di daftar");
    ok("ubah nama → 200 dan slug tetap");
  }

  // 7. Kategori berisi artikel tidak bisa dihapus → 409 dengan peringatan.
  {
    const daftar = await daftarKategori();
    const berisi = daftar.find((k) => k.articleCount > 0);
    assert.ok(berisi, "tidak ada kategori berisi artikel di seed");
    const r = await ubah(berisi.slug, "DELETE", cookieAdmin, BASE);
    assert.equal(r.status, 409, `status hapus kategori berisi ${r.status}`);
    const body = await r.json();
    assert.equal(body.success, false);
    assert.ok(body.message.includes(String(berisi.articleCount)), `pesan tanpa jumlah artikel: ${body.message}`);
    const sesudah = await daftarKategori();
    assert.ok(sesudah.some((k) => k.slug === berisi.slug), "kategori berisi artikel ikut terhapus");
    ok("kategori berisi artikel → 409 dengan jumlah artikel di pesan");
  }

  // 8. Kategori kosong bisa dihapus → 200 dan hilang dari daftar.
  {
    const r = await ubah(slugDibuat, "DELETE", cookieAdmin, BASE);
    assert.equal(r.status, 200, `status hapus kategori kosong ${r.status}`);
    const body = await r.json();
    assert.equal(body.success, true);
    const daftar = await daftarKategori();
    assert.equal(daftar.some((k) => k.slug === slugDibuat), false, "kategori masih ada di daftar");
    ok("kategori kosong → 200 dan hilang dari daftar");
  }

  // 9. Slug tidak dikenal → 404.
  {
    const r = await ubah("slug-tidak-ada", "DELETE", cookieAdmin, BASE);
    assert.equal(r.status, 404, `status slug tidak dikenal ${r.status}`);
    ok("slug tidak dikenal → 404");
  }
} finally {
  // Bersihkan kategori uji supaya papan dan seed tidak tercemar.
  if (cookieAdmin) {
    await ubah(slugDibuat, "DELETE", cookieAdmin, BASE).catch(() => null);
  }
}

console.log(`\nTOTAL: ${lulus} pemeriksaan gerbang kategori lulus`);
