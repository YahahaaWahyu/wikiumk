// Uji antarmuka kelola kategori memakai Playwright melawan server hidup.
// BASE_URL=http://localhost:3000 node scripts/category-ui.test.mjs
//
// Akun seed admin@dev.com dipakai untuk masuk, kategori uji dibuat lewat
// formulir lalu dibersihkan dari database di blok finally.
import "dotenv/config";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { Client } from "pg";

Object.defineProperty(process, "platform", { value: "linux" });
const { chromium } = await import("playwright-core");

const BASE = process.env.BASE_URL ?? "http://localhost:3000";

function findBrowser() {
  if (process.env.CHROMIUM_PATH && existsSync(process.env.CHROMIUM_PATH)) {
    return process.env.CHROMIUM_PATH;
  }
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/data/data/com.termux/files/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/usr/bin/google-chrome",
  ];
  const found = candidates.find((p) => existsSync(p));
  if (!found) throw new Error("Browser Chromium atau Edge tidak ditemukan");
  return found;
}

const hasil = [];
async function cek(nama, fn) {
  try {
    await fn();
    hasil.push({ nama, lulus: true });
    console.log(`ok ${hasil.length} ${nama}`);
  } catch (err) {
    hasil.push({ nama, lulus: false });
    console.log(`not ok ${hasil.length} ${nama}`);
    console.log(`    ${err.message.split("\n")[0]}`);
    const pesan = await page.getByRole("alert").allInnerTexts().catch(() => []);
    if (pesan.length > 0) console.log(`    alert: ${pesan.join(" | ").slice(0, 300)}`);
  }
}

const browser = await chromium.launch({
  executablePath: findBrowser(),
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await context.newPage();
// PW_TIMEOUT mempersingkat masa tunggu aksi saat menguji kegagalan. Navigasi
// tetap lama karena kompilasi dev di Termux bisa lebih dari satu menit.
const tunggu = Number(process.env.PW_TIMEOUT ?? 180000);
page.setDefaultTimeout(tunggu);
page.setDefaultNavigationTimeout(180000);

const runtimeErrors = [];
page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
page.on("console", (msg) => {
  if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
});

const stamp = Date.now().toString(36);
const namaBaru = `Uji Kategori UI ${stamp}`;
const namaUbah = `Uji Kategori UI Ubah ${stamp}`;
let slugBaru = "";

const daftar = async () => {
  const r = await fetch(`${BASE}/api/categories`);
  const body = await r.json();
  return body.data;
};

// Preloader menutup halaman sampai mesin intro selesai atau penghitung 15 detik
// habis, jadi klik baru aman setelah is-preloading hilang.
async function tungguSiap() {
  await page.waitForFunction(
    () => !document.documentElement.classList.contains("is-preloading"),
    null,
    { timeout: 60000 },
  );
}

try {
  // Masuk lewat API supaya uji ini tidak bergantung pada hidrasi formulir login.
  const res = await fetch(`${BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ email: "admin@dev.com", password: "admin123" }),
  });
  assert.ok(res.ok, `masuk gagal: ${res.status}`);
  const setCookie = res.headers.getSetCookie?.() ?? [];
  assert.ok(setCookie.length > 0, "respons masuk tanpa cookie sesi");
  await context.addCookies(
    setCookie.map((c) => {
      const pair = c.split(";")[0];
      const eq = pair.indexOf("=");
      return {
        name: pair.slice(0, eq),
        value: pair.slice(eq + 1),
        domain: "localhost",
        path: "/",
      };
    }),
  );

  await page.goto(`${BASE}/admin/kategori`, { waitUntil: "domcontentloaded" });
  await tungguSiap();

  await cek("halaman kelola kategori terbuka untuk admin", async () => {
    await page.getByRole("heading", { name: "Kelola Kategori" }).waitFor({ state: "visible" });
  });

  await cek("menambah kategori lewat formulir menampilkan baris baru", async () => {
    await page.locator("#category-name").fill(namaBaru);
    await page.getByRole("button", { name: "Tambah kategori" }).click();
    const baris = page.getByRole("listitem").filter({ hasText: namaBaru });
    await baris.waitFor({ state: "visible" });
    await baris.getByText("0 artikel").waitFor({ state: "visible" });
    const data = await daftar();
    const ketemu = data.find((k) => k.name === namaBaru);
    assert.ok(ketemu, "kategori tidak tersimpan di server");
    slugBaru = ketemu.slug;
  });

  await cek("nama kosong ditolak dengan pesan galat di halaman", async () => {
    await page.locator("#category-name").fill("   ");
    await page.getByRole("button", { name: "Tambah kategori" }).click();
    const alert = page.getByRole("alert");
    await alert.first().waitFor({ state: "visible" });
    assert.ok((await alert.first().innerText()).trim().length > 0, "pesan galat kosong");
    await page.locator("#category-name").fill("");
  });

  await cek("mengubah nama mengganti tampilan tanpa mengubah slug", async () => {
    const baris = page.getByRole("listitem").filter({ hasText: namaBaru });
    await baris.getByRole("button", { name: "Ubah nama" }).click();
    await page.locator("#category-rename").fill(namaUbah);
    await page.getByRole("button", { name: "Simpan" }).click();
    await page.getByRole("listitem").filter({ hasText: namaUbah }).waitFor({ state: "visible" });
    const data = await daftar();
    const ketemu = data.find((k) => k.slug === slugBaru);
    assert.equal(ketemu.name, namaUbah, "nama tidak berubah di server");
  });

  await cek("kategori berisi artikel menampilkan peringatan dan tidak terhapus", async () => {
    const data = await daftar();
    const berisi = data.find((k) => k.articleCount > 0);
    assert.ok(berisi, "tidak ada kategori berisi artikel di seed");
    const baris = page.getByRole("listitem").filter({ hasText: berisi.name });
    await baris.getByRole("button", { name: "Hapus" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor({ state: "visible" });
    const teks = await dialog.innerText();
    assert.ok(teks.includes(String(berisi.articleCount)), `peringatan tanpa jumlah artikel: ${teks}`);
    assert.equal(
      await dialog.getByRole("button", { name: "Hapus", exact: true }).count(),
      0,
      "kategori berisi artikel tetap punya tombol hapus",
    );
    await dialog.getByRole("button", { name: "Tutup" }).click();
    await dialog.waitFor({ state: "hidden" });
    const sesudah = await daftar();
    assert.ok(sesudah.some((k) => k.slug === berisi.slug), "kategori berisi artikel ikut terhapus");
    await page.getByRole("listitem").filter({ hasText: berisi.name }).waitFor({ state: "visible" });
  });

  await cek("menghapus kategori kosong menghilangkan barisnya", async () => {
    const baris = page.getByRole("listitem").filter({ hasText: namaUbah });
    await baris.getByRole("button", { name: "Hapus" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.waitFor({ state: "visible" });
    await dialog.getByRole("button", { name: "Hapus", exact: true }).click();
    await page.getByRole("listitem").filter({ hasText: namaUbah }).waitFor({ state: "hidden" });
    const data = await daftar();
    assert.equal(data.some((k) => k.slug === slugBaru), false, "kategori masih ada di server");
  });
} finally {
  await browser.close();
  if (process.env.DATABASE_URL) {
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      await client.query('DELETE FROM "category" WHERE "name" LIKE $1', ["Uji Kategori UI %"]);
    } finally {
      await client.end();
    }
  }
}

const gagal = hasil.filter((h) => !h.lulus);
if (runtimeErrors.length > 0) {
  console.log(`\nINFO galat runtime (${runtimeErrors.length}, di luar cakupan uji UI):`);
  for (const e of [...new Set(runtimeErrors)]) console.log(`  - ${e.slice(0, 200)}`);
}
console.log(`\nTOTAL: ${hasil.length - gagal.length}/${hasil.length} skenario UI kategori lulus`);
if (gagal.length > 0) process.exitCode = 1;
