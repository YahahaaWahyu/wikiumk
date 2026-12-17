// Uji sakelar posting anonim dan komentar anonim memakai Playwright melawan server hidup.
// Jalankan: BASE_URL=http://localhost:3000 node scripts/playwright-anon.test.mjs
import "dotenv/config";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { Client } from "pg";

// playwright-core menolak process.platform "android" saat menghitung cache
// browser, padahal Chromium dijalankan lewat executablePath manual.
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
    hasil.push({ nama, lulus: false, err: err.message });
    console.log(`not ok ${hasil.length} ${nama}`);
    console.log(`    ${err.message.split("\n")[0]}`);
  }
}

const browser = await chromium.launch({
  executablePath: findBrowser(),
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage"],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
const page = await context.newPage();
// Kompilasi dev di Termux bisa lebih dari 30 detik untuk halaman pertama.
page.setDefaultTimeout(180000);
page.setDefaultNavigationTimeout(180000);

const runtimeErrors = [];
page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
page.on("console", (msg) => {
  if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
});

const createdPostIds = [];
let namaTampilan = "";
let noShot = 0;

// Menyimpan potongan layar sebagai bukti, disimpan di folder sementara.
async function cshot(nama, locator) {
  noShot += 1;
  const path = `/data/data/com.termux/files/usr/tmp/opencode/anon-${noShot}-${nama}.png`;
  await locator.screenshot({ path });
  console.log(`    screenshot: ${path}`);
}

async function terbitkan(judul, anonim) {
  await page.goto(`${BASE}/forum/baru`, { waitUntil: "domcontentloaded" });
  await tungguSiap();
  await page.locator("#forum-community").click();
  await page.getByRole("option", { name: /f\/informatika/i }).click();
  await page.locator("#forum-category").click();
  await page.getByRole("option", { name: "Diskusi" }).click();
  await page.locator("#forum-title").fill(judul);
  await page.locator("#forum-content").fill(`Isi uji ${judul} untuk memeriksa pilihan anonim.`);
  const sakelar = page.locator("#forum-anonymous");
  assert.equal(await sakelar.isChecked(), false, "sakelar anonim harusnya default tidak dicentang");
  if (anonim) await sakelar.check();
  await cshot(
    anonim ? "sakelar-posting-anonim" : "sakelar-posting-nama",
    page.locator("#forum-anonymous").locator("xpath=ancestor::form"),
  );
  await page.getByRole("button", { name: "Terbitkan" }).click();
  await page.waitForURL(/\/forum\/(?!baru$)[^/?#]+/);
  const id = page.url().split("/forum/")[1].split(/[?#]/)[0];
  createdPostIds.push(id);
  return id;
}

async function teksArtikel() {
  return (await page.locator("main article").first().textContent()) ?? "";
}

// Menunggu mesin intro selesai memasang hidrasi sebelum menyentuh halaman,
// kalau tidak, klik tombol bisa dilakukan sebelum React terpasang.
async function tungguSiap() {
  await page.waitForFunction(
    () => document.documentElement.classList.contains("is-loaded"),
    null,
    { timeout: 60000 },
  );
}

async function kirimKomentar(teks, anonim) {
  await tungguSiap();
  await page.getByLabel("Tulis komentar").fill(teks);
  if (anonim) await page.getByLabel("Komentar anonim").check();
  await page.locator("#komentar form").first().getByRole("button", { name: "Kirim" }).click();
  // Penunggu memakai hilangnya pesan daftar kosong, kalau memakai teks komentar
  // yang baru diketik, isian textarea ikut cocok dan hasilnya palsu.
  try {
    await page.getByText("Belum ada tanggapan").waitFor({ state: "detached", timeout: 60000 });
  } catch {
    const pesan = await page.getByRole("alert").allInnerTexts().catch(() => []);
    throw new Error(`komentar tidak muncul di daftar, pesan galat: ${pesan.join(" | ") || "tidak ada"}`);
  }
  return (await page.locator("#komentar").innerText()) ?? "";
}

async function setelahMuatUlang(teks) {
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByText(teks, { exact: true }).last().waitFor({ state: "visible", timeout: 60000 });
  return (await page.locator("#komentar").innerText()) ?? "";
}

try {
  await page.goto(`${BASE}/profil`, { waitUntil: "domcontentloaded" });
  await page.waitForURL(/\/login/);
  await page.getByLabel("Email").fill("student@dev.com");
  await page.getByLabel("Password", { exact: true }).fill("student123");
  await page.getByRole("button", { name: "Masuk" }).click();
  await page.waitForURL(/\/profil/);
  await page.getByRole("heading", { name: "Profil Pengguna" }).waitFor({ state: "visible" });
  namaTampilan = await page.locator("#profile-name").inputValue();

  let idBuka = "";
  await cek("postingan tanpa sakelar tampil dengan nama penulis", async () => {
    idBuka = await terbitkan("Uji Tampil Nama Playwright", false);
    const teks = await teksArtikel();
    await cshot("postingan-tampil-nama", page.locator("main article").first());
    assert.ok(teks.includes(namaTampilan), `nama ${namaTampilan} tidak ada di: ${teks.slice(0, 200)}`);
    assert.equal(teks.includes("Anonim"), false, "seharusnya tidak ada label Anonim");
  });

  await cek("nama penulis tetap setelah muat ulang", async () => {
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.ok((await teksArtikel()).includes(namaTampilan));
  });

  await cek("komentar tanpa sakelar langsung tampil dengan nama", async () => {
    const teks = await kirimKomentar("Komentar tampil nama Playwright", false);
    await cshot("komentar-tampil-nama", page.locator("#komentar"));
    assert.ok(
      teks.includes(namaTampilan),
      `komentator tidak bernama, isi #komentar: ${teks.slice(0, 240)}`,
    );
  });

  await cek("komentar tanpa sakelar tetap bernama setelah muat ulang", async () => {
    const teks = await setelahMuatUlang("Komentar tampil nama Playwright");
    assert.ok(
      teks.includes(namaTampilan),
      `komentator tidak bernama, isi #komentar: ${teks.slice(0, 240)}`,
    );
  });

  let idAnon = "";
  await cek("postingan dengan sakelar tampil sebagai Anonim", async () => {
    idAnon = await terbitkan("Uji Posting Anonim Playwright", true);
    const teks = await teksArtikel();
    await cshot("postingan-anonim", page.locator("main article").first());
    assert.ok(teks.includes("Anonim"), "label Anonim tidak tampil");
    assert.equal(teks.includes(namaTampilan), false, "nama penulis bocor pada postingan anonim");
  });

  await cek("komentar dengan sakelar tampil sebagai Anonim", async () => {
    const teks = await kirimKomentar("Komentar anonim Playwright", true);
    await cshot("komentar-anonim", page.locator("#komentar"));
    assert.ok(teks.includes("Anonim"), `label Anonim tidak ada, isi #komentar: ${teks.slice(0, 240)}`);
    assert.equal(teks.includes(namaTampilan), false, "nama komentator bocor pada komentar anonim");
  });

  await cek("komentar anonim tetap Anonim setelah muat ulang", async () => {
    const teks = await setelahMuatUlang("Komentar anonim Playwright");
    assert.ok(teks.includes("Anonim"), `label Anonim tidak ada, isi #komentar: ${teks.slice(0, 240)}`);
    assert.equal(teks.includes(namaTampilan), false, "nama komentator bocor pada komentar anonim");
  });

  // Galat runtime dicatat sebagai informasi saja karena halaman juga memuat
  // mesin intro dan tema yang tidak ada hubungannya dengan sakelar anonim.
} finally {
  await browser.close();
  if (process.env.DATABASE_URL) {
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      if (createdPostIds.length > 0) {
        await client.query('DELETE FROM "forum_post" WHERE id = ANY($1::text[])', [createdPostIds]);
      }
    } finally {
      await client.end();
    }
  }
}

const gagal = hasil.filter((h) => !h.lulus);
if (runtimeErrors.length > 0) {
  console.log(`\nINFO galat runtime (${runtimeErrors.length}, di luar cakupan uji anonim):`);
  for (const e of [...new Set(runtimeErrors)]) console.log(`  - ${e.slice(0, 200)}`);
}
console.log(`\nTOTAL: ${hasil.length - gagal.length}/${hasil.length} skenario anonim lulus`);
if (gagal.length > 0) process.exitCode = 1;
