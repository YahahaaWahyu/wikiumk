// Tangkap halaman produksi pada lebar frame wireframe supaya bisa dibandingkan.
// Jalankan dengan server hidup, hasil masuk ke docs/wireframe/.capture/.
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const OUT = new URL("../.capture/", import.meta.url);

// path -> tinggi frame wireframe yang setara
const SHOTS = [
  ["/", "home", 1120],
  ["/artikel/beasiswa-ppm-2026", "artikel", 1320],
  ["/login", "login", 820],
  ["/register", "register", 960],
  ["/docs", "docs", 740],
  ["/beranda", "beranda", 1000],
  ["/tentang", "tentang", 900],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();

for (const [route, name, height] of SHOTS) {
  try {
    await page.setViewportSize({ width: 1440, height });
    await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 60000 });
    // Biarkan preloader dan intro selesai sebelum diambil.
    await page.waitForTimeout(4000);
    await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, OUT)) });
    console.log(`ok   ${name.padEnd(10)} ${route}`);
  } catch (err) {
    console.log(`GAGAL ${name.padEnd(10)} ${route} ${err.message.slice(0, 80)}`);
  }
}

await browser.close();
