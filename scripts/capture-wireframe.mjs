// Tangkap halaman produksi pada beberapa lebar layar dan saat popup terbuka
// supaya bisa dipakai acuan menyusun wireframe.
// Jalankan dengan server hidup, hasil masuk ke .capture/.
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = new URL("../.capture/", import.meta.url);

// singkatan perangkat -> lebar viewport
const DEVICES = [
  ["d", 1440, 1120],
  ["t", 834, 1112],
  ["m", 390, 844],
];

const PAGES = [
  ["/", "home"],
  ["/beranda", "beranda"],
  ["/artikel/jadwal-uas-semester-ganjil", "artikel"],
  ["/login", "login"],
  ["/register", "register"],
  ["/docs", "docs"],
  ["/tentang", "tentang"],
  ["/halaman-tidak-ada", "notfound"],
];

const ADMIN_PAGES = [
  ["/admin", "admin"],
  ["/admin/artikel/baru", "admin-baru"],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });

const tembak = async (page, route, name) => {
  try {
    await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2500);
    // gulir dulu ke bawah supaya elemen yang muncul saat scroll ikut terlacak
    await page.evaluate(async () => {
      const tinggi = document.documentElement.scrollHeight;
      for (let y = 0; y < tinggi; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1200);
    await page.screenshot({
      path: fileURLToPath(new URL(`${name}.png`, OUT)),
      fullPage: true,
    });
    console.log(`ok   ${name}`);
  } catch (err) {
    console.log(`GAGAL ${name} ${route} ${err.message.slice(0, 90)}`);
  }
};

// --- halaman publik, tiap perangkat ---
for (const [singkat, width, height] of DEVICES) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    isMobile: width < 700,
    hasTouch: width < 700,
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  for (const [route, nama] of PAGES) await tembak(page, route, `${nama}-${singkat}`);
  await ctx.close();
}

// --- halaman admin, di balik gerbang sesi ---
const masuk = await fetch(`${BASE}/api/auth/sign-in/email`, {
  method: "POST",
  headers: { "content-type": "application/json", origin: BASE },
  body: JSON.stringify({ email: "admin@dev.com", password: "admin123" }),
});
if (!masuk.ok) {
  console.log(`GAGAL masuk admin ${masuk.status}`);
} else {
  const cookie = (masuk.headers.getSetCookie?.() ?? [])
    .map((c) => c.split(";")[0])
    .join("; ");
  const kuki = cookie.split("; ").map((pair) => {
    const i = pair.indexOf("=");
    return { name: pair.slice(0, i), value: pair.slice(i + 1), domain: "localhost", path: "/" };
  });
  const daftar = await (await fetch(`${BASE}/api/articles`)).json();
  const slug = daftar.data[0].slug;

  for (const [singkat, width, height] of DEVICES) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      isMobile: width < 700,
      hasTouch: width < 700,
      deviceScaleFactor: 1,
    });
    await ctx.addCookies(kuki);
    const page = await ctx.newPage();
    for (const [route, nama] of ADMIN_PAGES) await tembak(page, route, `${nama}-${singkat}`);
    await tembak(page, `/admin/artikel/${slug}/ubah`, `admin-ubah-${singkat}`);
    await ctx.close();
  }

  // --- popup & sheet ---
  // dialog hapus di daftar admin
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    await ctx.addCookies(kuki);
    const page = await ctx.newPage();
    await page.goto(`${BASE}/admin`, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2000);
    await page.getByRole("button", { name: "Hapus", exact: true }).first().click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: fileURLToPath(new URL("popup-hapus.png", OUT)) });
    console.log("ok   popup-hapus");
    await ctx.close();
  }

  // dialog simpan di form artikel baru
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
    await ctx.addCookies(kuki);
    const page = await ctx.newPage();
    await page.goto(`${BASE}/admin/artikel/baru`, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2000);
    await page.getByLabel("Judul artikel").fill("Pratinjau judul artikel");
    await page.getByRole("button", { name: "Terbitkan artikel" }).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: fileURLToPath(new URL("popup-simpan.png", OUT)) });
    console.log("ok   popup-simpan");
    await ctx.close();
  }

  // sheet navigasi di ponsel
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await ctx.addCookies(kuki);
    const page = await ctx.newPage();
    await page.goto(BASE + "/", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2000);
    await page.getByLabel("Buka menu navigasi").click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: fileURLToPath(new URL("popup-menu-ponsel.png", OUT)) });
    console.log("ok   popup-menu-ponsel");
    await ctx.close();
  }

  // sheet saringan di ponsel
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await ctx.addCookies(kuki);
    const page = await ctx.newPage();
    await page.goto(BASE + "/beranda", { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForTimeout(2500);
    await page.getByRole("button", { name: "Saring" }).click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: fileURLToPath(new URL("popup-saring-ponsel.png", OUT)) });
    console.log("ok   popup-saring-ponsel");
    await ctx.close();
  }
}

await browser.close();
