// Uji gerbang endpoint profil. Butuh server dev hidup + akun seed:
// BASE_URL=http://localhost:3000 node scripts/profile-gate.test.mjs
//
// Pemeriksaan 1 sampai 3 milik tim backend. Pemeriksaan 4 sampai 10 untuk
// halaman profil ditambahkan tim frontend pada berkas yang sama, jangan
// menyentuh bagian milik tim lain.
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

const kirimNama = (cookie, origin, name) =>
  fetch(`${BASE}/api/profile`, {
    method: "POST",
    headers: { "content-type": "application/json", origin, cookie },
    body: JSON.stringify({ name }),
  });

// 1. Tanpa cookie → 401 dengan amplop galat.
{
  const r = await kirimNama("", BASE, "Tanpa Sesi");
  assert.equal(r.status, 401, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.success, false);
  assert.ok(body.message, "respons 401 tanpa message");
  ok("tanpa cookie → 401");
}

// 2. Input salah tetap 400 dan Origin tidak cocok tetap 403, bukan 500.
{
  const cookie = await masuk("student@dev.com", "student123");

  const salahTipe = await kirimNama(cookie, BASE, 123);
  assert.equal(salahTipe.status, 400, `status name:123 = ${salahTipe.status}`);
  const bodyTipe = await salahTipe.json();
  assert.equal(bodyTipe.success, false);
  assert.ok(bodyTipe.message, "respons 400 tanpa message");

  const kosong = await kirimNama(cookie, BASE, "   ");
  assert.equal(kosong.status, 400, `status nama kosong = ${kosong.status}`);

  const originSalah = await kirimNama(cookie, "http://contoh.invalid", "Uji Origin");
  assert.equal(originSalah.status, 403, `status origin salah = ${originSalah.status}`);
  ok('{"name": 123} dan nama kosong → 400, origin salah → 403');
}

// 3. Nama valid → 200, data.name benar, dan set-cookie ikut terkirim supaya
//    Navbar menampilkan nama baru tanpa memuat ulang halaman.
{
  const cookie = await masuk("student@dev.com", "student123");
  const namaUji = "Mahasiswa Uji Profil";
  const r = await kirimNama(cookie, BASE, namaUji);
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.success, true);
  assert.equal(body.data.name, namaUji);
  const setCookie = (r.headers.getSetCookie?.() ?? []).join(" ");
  assert.ok(setCookie.length > 0, "respons 200 tanpa set-cookie");
  ok("nama valid → 200 + data.name + set-cookie");

  // Kembalikan nama semula supaya tampilan akun seed tidak berubah.
  const kembali = await kirimNama(cookie, BASE, "Mahasiswa");
  assert.equal(kembali.status, 200, `pengembalian nama ${kembali.status}`);
}

// Pemeriksaan 4 sampai 10 (halaman profil, sesi, dan kata sandi) ditambahkan
// tim frontend di bawah sini.

console.log(`\nTOTAL: ${lulus} pemeriksaan lulus ✓`);
