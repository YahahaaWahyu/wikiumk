// Uji fungsional end-to-end memakai Playwright melawan server lokal hidup dan database seed.
// Jalankan: BASE_URL=http://localhost:3000 node scripts/playwright-functional.test.mjs
import "dotenv/config";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { Client } from "pg";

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

let lulus = 0;
const ok = (nama) => {
  lulus += 1;
  console.log(`ok ${lulus} ${nama}`);
};

const browser = await chromium.launch({
  executablePath: findBrowser(),
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});

const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
const page = await context.newPage();

const runtimeErrors = [];
page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
page.on("console", (msg) => {
  if (msg.type() === "error") runtimeErrors.push(`console.error: ${msg.text()}`);
});

const uniqueSlug = `pw-${Date.now().toString(36)}`;
const createdPostIds = [];
let renamedUser = false;

try {
  // 1. Beranda: pencarian cepat hero, tab Forum, dan ganti suasana kanvas.
  {
    await page.goto(`${BASE}/`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => document.documentElement.classList.remove("is-preloading"));

    const search = page.getByLabel("Cari artikel PojokUMK");
    await search.fill("beasiswa");
    await page.getByText("Beasiswa PPM 2026 Dibuka").first().waitFor({ state: "visible" });
    await page.getByRole("link", { name: "Lihat semua hasil" }).waitFor({ state: "visible" });

    await page.getByRole("tab", { name: "Forum" }).click();
    await page.getByRole("link", { name: "Buka forum" }).first().waitFor({ state: "visible" });

    const canvasBtn = page.getByRole("button", { name: /Ganti suasana/i });
    const beforeCanvas = await canvasBtn.textContent();
    await canvasBtn.click();
    const afterCanvas = await canvasBtn.textContent();
    assert.notEqual(beforeCanvas, afterCanvas);
    ok("beranda cari panduan, pindah tab forum, dan ganti suasana");
  }

  // 2. Pengalihan tamu dari /profil ke /login, login student, dan dropdown akun + tema.
  {
    await page.goto(`${BASE}/profil`, { waitUntil: "domcontentloaded" });
    await page.waitForURL(/\/login/);

    await page.getByLabel("Email").fill("student@dev.com");
    await page.getByLabel("Password", { exact: true }).fill("student123");
    await page.getByRole("button", { name: "Masuk" }).click();
    await page.waitForURL(/\/profil/);

    await page.getByRole("heading", { name: "Profil Pengguna" }).waitFor({ state: "visible" });

    const menuBtn = page.getByRole("button", { name: "Menu akun" });
    await menuBtn.click();
    const wasDark = await page.evaluate(() => document.documentElement.classList.contains("dark"));
    await page.getByRole("menuitem", { name: wasDark ? "Mode Terang" : "Mode Gelap" }).click();
    await page.waitForFunction(
      (prev) => document.documentElement.classList.contains("dark") !== prev,
      wasDark,
    );
    ok("pengalihan /profil, login form nyata, dan sakelar tema navbar");
  }

  // 3. Profil: ubah nama tampilan, cek persistensi setelah muat ulang, lalu pulihkan.
  {
    const nameInput = page.locator("#profile-name");
    await nameInput.fill("Mahasiswa Playwright");
    renamedUser = true;
    await page.getByRole("button", { name: "Simpan nama" }).click();
    await page.getByText("Nama profil berhasil diperbarui.").waitFor({ state: "visible" });

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByRole("heading", { name: "Mahasiswa Playwright" }).waitFor({ state: "visible" });

    await page.locator("#profile-name").fill("Mahasiswa");
    await page.getByRole("button", { name: "Simpan nama" }).click();
    await page.getByText("Nama profil berhasil diperbarui.").waitFor({ state: "visible" });
    renamedUser = false;

    await page.getByRole("table").getByText("Sesi ini", { exact: true }).waitFor({ state: "visible" });
    ok("profil ubah nama persisten, pemulihan nama, dan daftar sesi aktif");
  }

  // 4. Komunitas: regresi status anggota di /f/informatika lalu buat komunitas baru di /f/baru.
  {
    await page.goto(`${BASE}/f/informatika`, { waitUntil: "domcontentloaded" });
    await page.locator("main header").getByRole("button", { name: "Keluar" }).waitFor({ state: "visible" });

    await page.goto(`${BASE}/f/baru`, { waitUntil: "domcontentloaded" });
    await page.locator("#community-name").fill("Komunitas Playwright");
    await page.locator("#community-slug").fill(uniqueSlug);
    await page.locator("#community-description").fill("Ruang uji fungsional komunitas end-to-end dengan Playwright.");
    await page.locator("#community-rules").fill("Patuhi etika diskusi kampus.");
    await page.getByRole("button", { name: "Buat Komunitas" }).click();

    await page.waitForURL(new RegExp(`/f/${uniqueSlug}$`));
    const communityHeader = page.locator("main header");
    await communityHeader.getByText("1 anggota").waitFor({ state: "visible" });

    await communityHeader.getByRole("button", { name: "Keluar" }).click();
    await communityHeader.getByText("0 anggota").waitFor({ state: "visible" });
    await communityHeader.getByRole("button", { name: "Gabung" }).click();
    await communityHeader.getByText("1 anggota").waitFor({ state: "visible" });
    ok("regresi anggota /f/informatika, buat komunitas baru, dan keluar/gabung");
  }

  // 5. Postingan baru, pilih combobox, vote, komentar induk + balasan, bagikan, dan persistensi.
  {
    await page.goto(`${BASE}/forum/baru`, { waitUntil: "domcontentloaded" });
    await page.locator("#forum-community").click();
    await page.getByRole("option", { name: new RegExp(`f/${uniqueSlug}`) }).click();

    await page.locator("#forum-category").click();
    await page.getByRole("option", { name: "Diskusi" }).click();

    await page.locator("#forum-title").fill("Diskusi Uji Fungsional Playwright");
    await page.locator("#forum-content").fill("Isi diskusi ini menguji alur penuh dari antarmuka hingga database.");
    await page.getByRole("button", { name: "Terbitkan" }).click();

    await page.waitForURL(/\/forum\/(?!baru$)[^/?#]+/);
    const postId = page.url().split("/forum/")[1].split(/[?#]/)[0];
    createdPostIds.push(postId);

    const articleBodyText = await page.locator("main article").first().textContent();
    assert.ok(articleBodyText?.includes("Anonim"));
    assert.equal(articleBodyText?.includes("student@dev.com"), false);

    // Vote naik persisten setelah muat ulang.
    const upBtn = page.getByRole("button", { name: "Dukung naik postingan" });
    await upBtn.click();
    await page.waitForFunction(() => {
      const btn = document.querySelector('button[aria-label="Dukung naik postingan"]');
      return btn?.getAttribute("aria-pressed") === "true";
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    assert.equal(await page.getByRole("button", { name: "Dukung naik postingan" }).getAttribute("aria-pressed"), "true");

    // Komentar induk dan balasan persisten.
    await page.getByLabel("Tulis komentar").fill("Komentar induk uji Playwright");
    await page.locator("#komentar form").first().getByRole("button", { name: "Kirim" }).click();
    await page.getByText("Komentar induk uji Playwright").waitFor({ state: "visible" });

    await page.getByRole("button", { name: "Balas" }).first().click();
    const replyBox = page.getByLabel("Tulis balasan komentar");
    await replyBox.fill("Balasan cabang uji Playwright");
    await replyBox.locator("xpath=ancestor::form").getByRole("button", { name: "Kirim" }).click();
    await page.getByText("Balasan cabang uji Playwright").waitFor({ state: "visible" });

    await page.reload({ waitUntil: "domcontentloaded" });
    await page.getByText("Diskusi (2)").waitFor({ state: "visible" });
    await page.getByText("Komentar induk uji Playwright").waitFor({ state: "visible" });
    await page.getByText("Balasan cabang uji Playwright").waitFor({ state: "visible" });

    // Tombol Bagikan menyalin tautan ke clipboard saat navigator.share tidak dipakai.
    await page.evaluate(() => {
      Object.defineProperty(navigator, "share", { value: undefined, configurable: true });
    });
    await page.getByRole("button", { name: /Bagikan/i }).click();
    await page.getByRole("button", { name: /Disalin/i }).waitFor({ state: "visible" });
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(clip.endsWith(`/forum/${postId}`), `clipboard tidak cocok: ${clip}`);
    ok("postingan baru, combobox, vote, komentar bertingkat, bagikan, dan persistensi");
  }

  // 6. Keluar lewat menu navbar, audit bebas error runtime, dan cek halaman 404.
  {
    await page.getByRole("button", { name: "Menu akun" }).click();
    await page.getByRole("menuitem", { name: "Keluar" }).click();
    await page.waitForURL(/\/login/);

    assert.deepEqual(runtimeErrors, [], `Ada galat konsol atau halaman: ${runtimeErrors.join(" | ")}`);
    ok("keluar akun via navbar dan nol console.error / pageerror");

    const res404 = await page.goto(`${BASE}/halaman-tidak-terdaftar-playwright`, {
      waitUntil: "domcontentloaded",
    });
    assert.equal(res404?.status(), 404);
    await page.locator("main svg").first().waitFor({ state: "visible" });
    await page.getByRole("link", { name: /Jelajah Arsip/i }).waitFor({ state: "visible" });
    ok("halaman 404 custom tampil bersama ilustrasi dan tautan navigasi");
  }
} finally {
  await browser.close();
  if (process.env.DATABASE_URL) {
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    await client.connect();
    try {
      if (renamedUser) {
        await client.query('UPDATE "user" SET name = $1 WHERE email = $2', [
          "Mahasiswa",
          "student@dev.com",
        ]);
      }
      if (createdPostIds.length > 0) {
        await client.query('DELETE FROM "forum_post" WHERE id = ANY($1::text[])', [createdPostIds]);
      }
      await client.query('DELETE FROM "forum_community" WHERE slug = $1', [uniqueSlug]);
    } finally {
      await client.end();
    }
  }
}

console.log(`\nTOTAL: ${lulus} skenario Playwright lulus ✓`);
