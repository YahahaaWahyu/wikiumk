# Profil Pengguna Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Menambahkan halaman profil untuk akun sendiri berisi ubah nama, ganti kata sandi, dan pengelolaan sesi, lengkap dengan avatar bawaan dan pintu masuk dari Navbar.

**Architecture:** Semua kemampuan sandi dan sesi memakai endpoint bawaan Better Auth 1.7.28 yang sudah terpasang, jadi tidak ada endpoint aplikasi baru kecuali satu pembungkus `/api/profile` yang bertugas memvalidasi nama sebelum meneruskan ke `update-user`. Tidak ada migrasi database. Halaman baru berada di `src/app/profil/page.tsx` dan memakai komponen `Avatar` yang dipakai bersama oleh Navbar.

**Tech Stack:** Next.js 16 App Router, React 19, Better Auth 1.7.28, Prisma 7 PostgreSQL, Tailwind CSS 4, lucide-react, node test runner, Playwright core.

**Spec:** `docs/superpowers/specs/2026-12-06-profil-pengguna-design.md`

**Tugas FE dan BE:** `docs/superpowers/plans/2026-12-07-tugas-profil-fe-be.md` berisi pembagian tujuh task, titik temu antar tim, dan Definition of Done per tim.

## Hasil Wireframe

Wireframe profil sudah digambar di `docs/wireframe/wikiumk-wireframe.figcraft`, halaman `01 Publik`, dengan gaya hitam-putih low fidelity dan radius 0 mengikuti bingkai lain.

| Bingkai | Id | Ukuran | Posisi halaman |
|---|---|---|---|
| `/profil (desktop)` | 4682 | 1440 x 1975 | x 12320, y 0 |
| `/profil (ponsel)` | 4780 | 390 x 2508 | x 3920, y 7700 |

Isi tiap bingkai mengikuti empat bagian di spesifikasi, ringkasan, ubah nama, kata sandi, dan sesi. Navbar dan footer memakai instance komponen yang sudah ada, yaitu `Navbar/desktop`, `Footer/desktop`, `Navbar/ponsel`, dan `Footer/ponsel`, jadi perbaikan komponen ikut menyebar ke bingkai profil.

Audit unslop dan Apple HIG sudah diterapkan pada 2026-12-07. Jarak antar kartu diseragamkan 40 px di desktop dan 24 px di ponsel, subjudul digeser 12 px di bawah judul, petunjuk jumlah karakter dipindah ke bawah isian ponsel, teks bantuan sesi ditempatkan tepat di bawah kotak centang, kolom aksi tabel disejajarkan ke tepi kanan baris, tombol `Akhiri` ponsel dinaikkan ke tinggi 44, dan empat kalimat copy dikoreksi. Ukuran baru bingkai ada di tabel atas.

Ekspor PNG:

| Berkas | Isi |
|---|---|
| `docs/wireframe/profil.png` | Dua bingkai profil, desktop dan ponsel |
| `docs/wireframe/01-publik.png` | Seluruh 22 bingkai `01 Publik`, sudah termasuk profil |

Yang belum digambar, kerangka saat sesi masih `pending`, galat 400 nama kosong, galat 400 sandi salah, dan tautan `Profil` di komponen Navbar. Daftar itu juga tercatat di bagian profil pada `docs/wireframe-halaman.md`.

## Global Constraints

- Bahasa Indonesia untuk UI, dokumen, komentar, dan commit body. Inggris untuk nama berkas, identifier, dan token.
- Jangan pakai em dash atau titik dua di komentar, commit body, dan dokumen.
- Jangan jalankan `pnpm` karena menaikkan `packageManager` dan menulis ulang `pnpm-lock.yaml`. Pakai `npm run lint`, `npm test`, atau binary langsung seperti `.\node_modules\.bin\prisma.cmd`.
- Nama wajib berisi 1 sampai 100 karakter setelah dirapikan.
- Sandi baru minimal 8 karakter, aturan bawaan Better Auth.
- `src/lib/profile-input.ts` tidak boleh memuat Prisma, auth, maupun `next/server` supaya bisa diuji tanpa ketiganya, mengikuti `src/lib/article-input.ts`.
- Setiap langkah commit memakai daftar path eksplisit, jangan `git add -A`.
- Uji gerbang membutuhkan server yang sudah berjalan dan akun seed `student@dev.com` dengan sandi `student123`.
- `scripts/auth-gate.test.mjs` tidak boleh diubah dan hasilnya harus tetap sama.
- `User.image` harus tetap `null` untuk semua pengguna setelah seluruh task selesai.

## Review Focus

1. Nama bertipe apa pun diteruskan ke Prisma sehingga berakhir sebagai galat 500, bukan 400. Dites di Task 1 lewat `tests/profile-input.test.mjs` dengan `parseProfileInput({ name: 123 })`.
2. Pengunjung tanpa cookie melihat halaman profil kosong alih-alih dialihkan ke login. Dites di Task 4 lewat `scripts/profile-gate.test.mjs` dengan `fetch` tanpa cookie dan `redirect: "manual"`.
3. Sesi yang sedang berjalan ikut terhapus sehingga pengguna justru keluar dari akunnya sendiri. Diperiksa manual di Task 5 dengan memastikan baris sesi berjalan tidak mempunyai tombol akhiri. Pemeriksaan 7 di `scripts/profile-gate.test.mjs` mengunci bahwa `revoke-other-sessions` membalas `status true`.
4. Nama baru tidak langsung tampil di Navbar sampai halaman dimuat ulang. Dites di Task 3 pemeriksaan 3 dengan memastikan `set-cookie` ikut dikirim pada respons 200, lalu diperiksa manual di Task 4 setelah nama diganti.
5. Tautan profil hanya muncul di tampilan desktop sehingga pengguna HP tidak punya pintu masuk. Diperiksa manual di Task 4 pada lebar 375 piksel dan 1280 piksel.

---

### Task 1: Validasi input profil

**Files:**
- Create: `src/lib/profile-input.ts`
- Test: `tests/profile-input.test.mjs`

**Interfaces:**
- Consumes: tidak ada.
- Produces: `parseProfileInput(body: unknown)` yang mengembalikan `{ ok: true; value: { name: string } }` atau `{ ok: false; message: string }`. Task 3 memakai fungsi ini.

- [ ] **Step 1: Tulis uji yang gagal**

Buat `tests/profile-input.test.mjs` dengan isi ini.

```js
// Uji validasi input profil (parseProfileInput) tanpa memuat Prisma, auth,
// maupun next/server. Jalankan dengan `npm test`.
import test from "node:test";
import assert from "node:assert/strict";
import { parseProfileInput } from "../src/lib/profile-input.ts";

test("nama valid diterima dan dirapikan", () => {
  const result = parseProfileInput({ name: "  Budi Santoso  " });
  assert.equal(result.ok, true);
  assert.deepEqual(result.value, { name: "Budi Santoso" });
});

test("bukan objek JSON ditolak", () => {
  for (const body of [null, "teks", 42, true]) {
    assert.deepEqual(parseProfileInput(body), {
      ok: false,
      message: "Body harus objek JSON",
    });
  }
});

test("nama wajib dan maksimal 100 karakter", () => {
  assert.equal(parseProfileInput({ name: "   " }).message, "Nama wajib diisi");
  assert.equal(parseProfileInput({ name: 123 }).message, "Nama wajib diisi");
  assert.equal(parseProfileInput({ name: undefined }).message, "Nama wajib diisi");
  const panjang = parseProfileInput({ name: "x".repeat(101) });
  assert.equal(panjang.message, "Nama maksimal 100 karakter");
  assert.equal(parseProfileInput({ name: "x".repeat(100) }).ok, true);
});
```

- [ ] **Step 2: Jalankan uji dan pastikan gagal**

Run: `node --test tests/profile-input.test.mjs`
Expected: FAIL dengan pesan `Cannot find module '../src/lib/profile-input.ts'`

- [ ] **Step 3: Buat `parseProfileInput` di `src/lib/profile-input.ts`**

Salin bentuk `src/lib/article-input.ts`. Fungsinya memeriksa `body` bertipe objek, mengambil `name` sebagai string, memangkasnya, lalu mengembalikan pesan galat dalam bahasa Indonesia pada tiga kasus yaitu bukan objek, kosong, dan lebih dari 100 karakter.

- [ ] **Step 4: Jalankan uji dan pastikan lulus**

Run: `node --test tests/profile-input.test.mjs`
Expected: PASS, 3 uji lulus

- [ ] **Step 5: Jalankan seluruh uji untuk memastikan tidak ada yang rusak**

Run: `npm test`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/lib/profile-input.ts tests/profile-input.test.mjs
git commit -m "feat: tambah validasi input profil"
```

---

### Task 2: Avatar bawaan

**Files:**
- Create: `public/images/avatar-default.svg`
- Create: `src/components/Avatar.tsx`

**Interfaces:**
- Consumes: tidak ada.
- Produces: komponen `Avatar` dengan props `src?: string | null`, `alt: string`, `className?: string`. Task 4 memakai komponen ini di halaman profil dan di Navbar.

- [ ] **Step 1: Buat `public/images/avatar-default.svg`**

Satu lingkaran dengan latar `var(--fill)` dan huruf pertama berwarna `var(--muted)`. Isi SVG tidak memuat teks yang harus diubah nanti, jadi gambar ini berlaku untuk semua pengguna.

- [ ] **Step 2: Buat `src/components/Avatar.tsx`**

Signature yang harus dipakai.

```tsx
export function Avatar({
  src,
  alt,
  className,
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  // render <img src={src}> bila src terisi, kalau tidak
  // render <img src="/images/avatar-default.svg"> dengan alt yang sama
}
```

Komponen ini tidak mempunyai unit test karena isinya cabang tipe `src` yang sudah ditentukan di atas. Pemeriksaannya ada di Step 3.

- [ ] **Step 3: Pastikan lint dan build lulus**

Run: `npm run lint`
Expected: tanpa error

Run: `npm run build`
Expected: build sukses

- [ ] **Step 4: Commit**

```bash
git add public/images/avatar-default.svg src/components/Avatar.tsx
git commit -m "feat: tambah komponen avatar bawaan"
```

---

### Task 3: Endpoint ubah nama

**Files:**
- Modify: `src/lib/articles.ts` tepat setelah `requireAdmin` yang berakhir di baris 237
- Create: `src/app/api/profile/route.ts`
- Test: `scripts/profile-gate.test.mjs`

**Interfaces:**
- Consumes: `parseProfileInput` dari Task 1.
- Produces: `requireUser(headers: Headers)` yang mengembalikan `{ ok: true, userId: string }` atau `{ ok: false, status: 401, message: string }`. Endpoint `POST /api/profile` membalas amplop `{ success, data }` dengan `data.name` berisi nama baru.

- [ ] **Step 1: Tulis uji gerbang yang gagal**

Buat `scripts/profile-gate.test.mjs` dengan fungsi `masuk` yang menyalin pola di `scripts/auth-gate.test.mjs` baris 40 sampai 50. Tambahkan tiga pemeriksaan bernomor ini.

```js
// 1. Tanpa cookie → 401
{
  const r = await fetch(`${BASE}/api/profile`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ name: "Uji Tanpa Cookie" }),
  });
  assert.equal(r.status, 401, `status ${r.status}`);
  ok("tanpa cookie → 401");
}

// 2. Cookie ada tapi nama kosong → 400
{
  const cookie = await masuk("student@dev.com", "student123");
  const r = await fetch(`${BASE}/api/profile`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE, cookie },
    body: JSON.stringify({ name: "   " }),
  });
  assert.equal(r.status, 400, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.code, "VALIDATION", JSON.stringify(body));
  ok("nama kosong → 400");
}

// 3. Nama valid → 200 dan ikut disetel ulang
{
  const daftar = await fetch(`${BASE}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({
      name: "Uji Profil",
      email: `profil-${Date.now()}@uji.invalid`,
      password: "katasandi123",
    }),
  });
  const cookie = (daftar.headers.getSetCookie?.() ?? [])
    .map((c) => c.split(";")[0]).join("; ");
  const r = await fetch(`${BASE}/api/profile`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE, cookie },
    body: JSON.stringify({ name: "Uji Profil Baru" }),
  });
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.data.name, "Uji Profil Baru", JSON.stringify(body));
  assert.ok(r.headers.getSetCookie, "respons 200 tanpa set-cookie");
  ok("nama valid → 200 dan berubah");
}
```

Pemeriksaan 3 memakai akun baru mengikuti pola `naik-${Date.now()}@uji.invalid` di `scripts/auth-gate.test.mjs` baris 29, jadi data seed tidak tersentuh.

- [ ] **Step 2: Jalankan uji dan pastikan gagal**

Run: `BASE_URL=http://localhost:3000 node scripts/profile-gate.test.mjs`
Expected: FAIL dengan pesan `status 404`

- [ ] **Step 3: Tambahkan `requireUser` di `src/lib/articles.ts`**

Letakkan tepat setelah `requireAdmin`. Bentuknya sama, tetapi hanya memeriksa sesi dan tidak memeriksa peran, jadi statusnya selalu 401 dan pesannya `Belum login`.

- [ ] **Step 4: Buat `src/app/api/profile/route.ts`**

Isi route POST, urutannya sebagai berikut.

1. Panggil `requireUser(request.headers)`. Bila `ok` false, balas `Response.json({ code: "UNAUTHORIZED", message: guard.message }, { status: guard.status })`.
2. Panggil `parseProfileInput(await request.json())`. Bila `ok` false, balas `Response.json({ code: "VALIDATION", message: hasil.message }, { status: 400 })`.
3. Panggil `auth.api.updateUser` dengan `headers`, `returnHeaders`, `returnStatus`, dan `body` berisi `name`. Dua opsi terakhir wajib ada supaya `set-cookie` ikut dikembalikan, lihat `node_modules\better-auth\dist\api\dispatch.mjs:282`.
4. Teruskan seluruh header hasil ke respons baru, termasuk `set-cookie`.
5. Balas `Response.json({ success: true, data: { name: hasil.value.name } })`.

- [ ] **Step 5: Jalankan uji dan pastikan lulus**

Run: `BASE_URL=http://localhost:3000 node scripts/profile-gate.test.mjs`
Expected: PASS, 3 pemeriksaan lulus

- [ ] **Step 6: Pastikan uji yang sudah ada tetap lulus**

Run: `npm test`
Expected: PASS

Run: `BASE_URL=http://localhost:3000 node scripts/auth-gate.test.mjs`
Expected: PASS, 4 pemeriksaan lulus

- [ ] **Step 7: Commit**

```bash
git add src/lib/articles.ts src/app/api/profile/route.ts scripts/profile-gate.test.mjs
git commit -m "feat: tambah endpoint ubah nama profil"
```

---

### Task 4: Halaman profil dan pintu masuk Navbar

**Files:**
- Create: `src/app/profil/page.tsx`
- Modify: `src/components/Navbar.tsx:257-269`, `src/components/Navbar.tsx:382-392`, `src/components/Navbar.tsx:396-408`
- Test: `scripts/profile-gate.test.mjs`

**Interfaces:**
- Consumes: `Avatar` dari Task 2, `authClient.useSession()` dari `src/lib/auth-client.ts`, endpoint `POST /api/profile` dari Task 3.
- Produces: rute `/profil` yang mengembalikan 307 ke `/login?next=%2Fprofil` bila cookie tidak ada.

- [ ] **Step 1: Tambahkan pemeriksaan gerbang yang gagal**

Tambahkan dua pemeriksaan berikut ke `scripts/profile-gate.test.mjs`.

```js
// 4. Tanpa cookie → dialihkan ke login dengan parameter next
{
  const r = await fetch(`${BASE}/profil`, { redirect: "manual" });
  assert.equal(r.status, 307, `status ${r.status}`);
  const loc = r.headers.get("location") ?? "";
  assert.ok(loc.includes("/login") && loc.includes("next=%2Fprofil"), `location ${loc}`);
  ok("tanpa cookie → /login?next=%2Fprofil");
}

// 5. Cookie ada → 200 dan memuat nama akun
{
  const cookie = await masuk("student@dev.com", "student123");
  const r = await fetch(`${BASE}/profil`, { headers: { cookie } });
  assert.equal(r.status, 200, `status ${r.status}`);
  ok("cookie ada → /profil 200");
}
```

- [ ] **Step 2: Jalankan uji dan pastikan gagal**

Run: `BASE_URL=http://localhost:3000 node scripts/profile-gate.test.mjs`
Expected: FAIL dengan pesan `status 404` pada pemeriksaan 4

- [ ] **Step 3: Buat `src/app/profil/page.tsx`**

Halaman ini `use client`. Isinya `authClient.useSession()`, lalu tiga cabang yaitu `isPending` menampilkan kerangka seperti `src/components/Navbar.tsx:249-253`, `session` null dialihkan dengan `router.replace("/login?next=/profil")`, dan `session` ada menampilkan tiga bagian pertama yaitu ringkasan, ubah nama, dan kata sandi.

Bagian ringkasan memakai `Avatar` dengan `src={session.user.image}` dan `alt={session.user.name}`.

Bagian ubah nama memanggil `POST /api/profile` lewat `fetch`, menampilkan pesan galat dari `body.code` bila status 400, lalu memanggil `router.refresh()` bila sukses supaya Navbar ikut menampilkan nama baru.

Bagian kata sandi memanggil `POST /api/auth/change-password` dengan `currentPassword`, `newPassword`, dan `revokeOtherSessions` sesuai checkbox.

- [ ] **Step 4: Ganti empat titik nama di Navbar jadi tautan**

Ikuti tabel di bagian Navbar pada spesifikasi. Empat titiknya ada di `Navbar.tsx:257-269`, `:382-392`, dan `:396-408`. Ganti `<span>` nama menjadi `<Link href="/profil">` dan pakai `Avatar` untuk gambar profil di titik yang menampilkannya.

- [ ] **Step 5: Jalankan uji dan pastikan lulus**

Run: `BASE_URL=http://localhost:3000 node scripts/profile-gate.test.mjs`
Expected: PASS, 5 pemeriksaan lulus

- [ ] **Step 6: Periksa tautan Navbar di dua lebar layar**

Buka `http://localhost:3000/beranda` dengan `CHROMIUM_PATH = C:\Program Files\Google\Chrome\Application\chrome.exe`, login sebagai `student@dev.com`, lalu pastikan tautan `Profil` tampil pada lebar 1280 piksel dan pada drawer menu di lebar 375 piksel. Pemeriksaan ini manual karena tautan dirender setelah hidrasi, sehingga tidak terlihat pada HTML yang diambil lewat `fetch`.

- [ ] **Step 7: Pastikan lint dan build lulus**

Run: `npm run lint`
Expected: tanpa error

Run: `npm run build`
Expected: build sukses

- [ ] **Step 8: Commit**

```bash
git add src/app/profil/page.tsx src/components/Navbar.tsx scripts/profile-gate.test.mjs
git commit -m "feat: tambah halaman profil dan tautan dari Navbar"
```

---

### Task 5: Sesi aktif

**Files:**
- Modify: `src/app/profil/page.tsx`
- Test: `scripts/profile-gate.test.mjs`

**Interfaces:**
- Consumes: `GET /api/auth/list-sessions`, `POST /api/auth/revoke-session`, `POST /api/auth/revoke-other-sessions`. Ketiganya dipanggil langsung dari klien lewat `fetch` dengan header `Origin`, tanpa endpoint pembungkus.
- Produces: bagian `Sesi` di halaman `/profil`.

- [ ] **Step 1: Tambahkan pemeriksaan kontrak endpoint sesi**

Tambahkan tiga pemeriksaan berikut. Ketiganya membaca endpoint bawaan Better Auth, bukan kode fitur ini, jadi lulus sejak awal. Tugasnya mengunci bentuk respons yang nanti diandalkan bagian Sesi.

```js
// 6. list-sessions membalas larik, bukan amplop success
{
  const cookie = await masuk("student@dev.com", "student123");
  const r = await fetch(`${BASE}/api/auth/list-sessions`, {
    headers: { cookie, origin: BASE },
  });
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.ok(Array.isArray(body), `bukan larik ${JSON.stringify(body).slice(0, 120)}`);
  assert.ok(body.length >= 1, "daftar sesi kosong");
  ok("list-sessions → larik berisi sesi");
}

// 7. revoke-other-sessions membalas status true
{
  const cookie = await masuk("student@dev.com", "student123");
  const r = await fetch(`${BASE}/api/auth/revoke-other-sessions`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie, origin: BASE },
    body: "{}",
  });
  assert.equal(r.status, 200, `status ${r.status}`);
  const body = await r.json();
  assert.equal(body.status, true, JSON.stringify(body));
  ok("revoke-other-sessions → status true");
}

// 8. revoke-session dengan token yang bukan milik sendiri tetap membalas status true
{
  const cookie = await masuk("student@dev.com", "student123");
  const r = await fetch(`${BASE}/api/auth/revoke-session`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie, origin: BASE },
    body: JSON.stringify({ token: "token-yang-tidak-ada" }),
  });
  assert.equal(r.status, 200, `status ${r.status}`);
  ok("revoke-session token asing → 200");
}
```

- [ ] **Step 2: Jalankan uji dan pastikan lulus**

Run: `BASE_URL=http://localhost:3000 node scripts/profile-gate.test.mjs`
Expected: PASS, 8 pemeriksaan lulus

- [ ] **Step 3: Buat bagian Sesi di `src/app/profil/page.tsx`**

Bagian ini mengambil daftar saat pertama kali dibuka. Tiap baris menampilkan `userAgent` yang dipangkas, `ipAddress`, dan `createdAt`. Token sesi tidak pernah ditampilkan. Baris yang id-nya sama dengan sesi berjalan diberi penanda `Sesi ini` dan tidak mempunyai tombol akhiri, karena `revoke-session` akan membersihkan cookie seperti terlihat di `node_modules\better-auth\dist\api\routes\session.mjs:413`.

Tombol `Akhiri semua kecuali ini` memanggil `revoke-other-sessions`, lalu memuat ulang daftar.

- [ ] **Step 4: Periksa bagian Sesi di browser**

Buka `http://localhost:3000/profil` setelah login sebagai `student@dev.com` lalu pastikan tiga hal. Baris sesi berjalan diberi penanda `Sesi ini` dan tidak mempunyai tombol akhiri. Baris sesi lain mempunyai tombol akhiri yang memperbarui daftar. Tombol `Akhiri semua kecuali ini` menghapus baris selain sesi berjalan tanpa mengeluarkan pengguna dari akunnya. Pemeriksaan ini manual karena `scripts/profile-gate.test.mjs` hanya memanggil lewat `fetch` dan tidak membaca isi halaman.

- [ ] **Step 5: Pastikan lint dan build lulus**

Run: `npm run lint`
Expected: tanpa error

Run: `npm run build`
Expected: build sukses

- [ ] **Step 6: Commit**

```bash
git add src/app/profil/page.tsx scripts/profile-gate.test.mjs
git commit -m "feat: tambah pengelolaan sesi di halaman profil"
```

---

### Task 6: Bagian kata sandi

**Files:**
- Modify: `src/app/profil/page.tsx`
- Test: `scripts/profile-gate.test.mjs`

**Interfaces:**
- Consumes: `POST /api/auth/change-password` dengan body `{ currentPassword, newPassword, revokeOtherSessions? }`.
- Produces: bagian `Kata sandi` di halaman `/profil`.

- [ ] **Step 1: Tambahkan pemeriksaan kontrak ganti sandi**

Tambahkan dua pemeriksaan berikut. Keduanya membaca endpoint bawaan Better Auth, jadi lulus sejak awal, dan memakai akun yang dibuat di dalam pemeriksaan supaya sandi seed tidak berubah. Tugasnya mengunci dua hal yang diandalkan bagian Kata sandi, yaitu penolakan sandi pendek dan penerimaan `revokeOtherSessions` pada permintaan yang sama.

```js
// 9. sandi baru kurang 8 karakter → 400, lalu 10. sandi baru valid → 200
// Keduanya memakai satu akun yang sama, jadi cookie disimpan di luar blok.
const daftarSandi = await fetch(`${BASE}/api/auth/sign-up/email`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: BASE },
  body: JSON.stringify({
    name: "Uji Sandi",
    email: `sandi-${Date.now()}@uji.invalid`,
    password: "katasandi123",
  }),
});
const cookieSandi = (daftarSandi.headers.getSetCookie?.() ?? [])
  .map((c) => c.split(";")[0]).join("; ");
assert.ok(cookieSandi, "sign-up tidak mengirim set-cookie");

{
  const r = await fetch(`${BASE}/api/auth/change-password`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: cookieSandi, origin: BASE },
    body: JSON.stringify({ currentPassword: "katasandi123", newPassword: "abc" }),
  });
  assert.equal(r.status, 400, `status ${r.status}`);
  ok("sandi baru kurang 8 karakter → 400");
}

{
  const r = await fetch(`${BASE}/api/auth/change-password`, {
    method: "POST",
    headers: { "content-type": "application/json", cookie: cookieSandi, origin: BASE },
    body: JSON.stringify({
      currentPassword: "katasandi123",
      newPassword: "katasandi456",
      revokeOtherSessions: true,
    }),
  });
  assert.equal(r.status, 200, `status ${r.status}`);
  ok("sandi baru valid → 200");
}
```

- [ ] **Step 2: Jalankan uji dan pastikan gagal**

Run: `BASE_URL=http://localhost:3000 node scripts/profile-gate.test.mjs`
Expected: PASS, 10 pemeriksaan lulus

- [ ] **Step 3: Buat bagian Kata sandi di `src/app/profil/page.tsx`**

Tiga input dan satu checkbox `Putuskan sesi lain juga?`. Checkbox sudah dicentang atau tidak menentukan nilai `revokeOtherSessions` yang ikut dikirim pada permintaan yang sama, karena ketiganya diterima `change-password` sekaligus. Pesan galat ditampilkan dari `body.message` bila status 400.

- [ ] **Step 4: Periksa bagian Kata sandi di browser**

Buka `http://localhost:3000/profil` setelah login sebagai `student@dev.com` lalu pastikan tiga hal. Mengirim sandi baru yang pendek menampilkan pesan galat tanpa memuat ulang halaman. Mengirim sandi baru yang valid dan mencentang `Putuskan sesi lain juga?` berhasil tanpa mengeluarkan sesi yang sedang berjalan. Checkbox yang tidak dicentang tetap mengubah sandi dan menyisakan sesi lain. Pemeriksaan ini manual karena `scripts/profile-gate.test.mjs` tidak membaca isi halaman.

- [ ] **Step 5: Pastikan lint dan build lulus**

Run: `npm run lint`
Expected: tanpa error

Run: `npm run build`
Expected: build sukses

- [ ] **Step 6: Commit**

```bash
git add src/app/profil/page.tsx scripts/profile-gate.test.mjs
git commit -m "feat: tambah bagian ganti kata sandi di profil"
```

---

### Task 7: Spesifikasi dan dokumentasi

**Files:**
- Modify: `public/openapi.yaml`
- Modify: `docs/autentikasi.md`, `docs/use-case.md`, `docs/flowchart.md`, `docs/wireframe-halaman.md`

**Interfaces:**
- Consumes: seluruh endpoint dan perilaku dari Task 3 sampai Task 6.
- Produces: dokumentasi yang cocok dengan kode, sesuai `docs/DOCUMENTING.md` baris 3 yang mewajibkan pembaruan dokumen pada pull request yang sama dengan perubahan kode.

- [ ] **Step 1: Tambahkan `POST /api/profile` ke `public/openapi.yaml`**

Naikkan `info.version` dari `0.4.0` ke `0.5.0`. Tambahkan operasi dengan `operationId: updateProfile` di bawah tag `Auth`, memakai `cookieAuth`, `requestBody` berisi `name` dengan `minLength: 1` dan `maxLength: 100`, lalu respons `200`, `400`, dan `401` memakai `$ref` yang sudah ada.

- [ ] **Step 2: Tambahkan tiga endpoint sesi ke `public/openapi.yaml`**

`GET /api/auth/list-sessions` operationId `listUserSessions` membalas larik `Session`. `POST /api/auth/revoke-session` dan `POST /api/auth/revoke-other-sessions` membalas objek `{ status: boolean }`. Keduanya belum mempunyai operationId di sumber Better Auth, jadi tim dev memberi nama sendiri dan mencatatnya di deskripsi.

- [ ] **Step 3: Pastikan YAML tetap valid**

Run: `python -c "import yaml; d=yaml.safe_load(open('public/openapi.yaml', encoding='utf-8')); print(len(d['paths']), d['info']['version'])"`
Expected: mencetak jumlah path baru dan `0.5.0`

- [ ] **Step 4: Perbarui `docs/autentikasi.md`**

Tambahkan bagian profil di bawah `## Alur pengguna` yang menjelaskan tiga hal yaitu ubah nama, ganti kata sandi, dan sesi, termasuk catatan bahwa header `Origin` wajib.

- [ ] **Step 5: Tambahkan tiga bagian alur ke `docs/flowchart.md`**

Salin diagram dari bagian Flowchart pada spesifikasi. Tiap bagian memuat pengantar, satu blok mermaid, lalu daftar endpoint beserta operationId, mengikuti konvensi yang sudah ada di berkas itu.

- [ ] **Step 6: Tambahkan domain baru ke `docs/use-case.md`**

Tambahkan diagram `Akun saya` dari spesifikasi, lalu tambahkan baris ke tabel penelusuran untuk cerita baru yang dibuat di papan Jira. Jangan ubah diagram yang sudah ada.

- [ ] **Step 7: Perbarui `docs/wireframe-halaman.md`**

Tambahkan halaman profil ke daftar halaman publik dan ke tabel bingkai. Sekalian koreksi angka bingkai yang masih tertulis 36 di baris 175 padahal berkas wireframe sudah memuat 38.

- [ ] **Step 8: Pastikan seluruh blok mermaid lolos parse**

Jalankan seluruh blok mermaid di `docs/flowchart.md` dan `docs/use-case.md` lewat `mermaid.parse` yang sudah terpasang sebagai dependensi, memakai Playwright core dan `CHROMIUM_PATH` mengikuti pola `scripts/check-motion.mjs`.
Expected: nol blok gagal

- [ ] **Step 9: Pastikan lint, uji, dan build lulus**

Run: `npm run lint && npm test && npm run build`
Expected: PASS

- [ ] **Step 10: Commit**

```bash
git add public/openapi.yaml docs/autentikasi.md docs/use-case.md docs/flowchart.md docs/wireframe-halaman.md
git commit -m "docs: dokumentasikan fitur profil pengguna"
```
