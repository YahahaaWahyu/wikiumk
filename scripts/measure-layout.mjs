// Ukur posisi navbar, footer, dan tinggi halaman pada tiap viewport
// supaya bingkai wireframe menempatkan komponen di koordinat yang benar.
// Jalankan dengan server hidup.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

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

const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });

const ukur = async (page) =>
  page.evaluate(() => {
    const kotak = (el) => {
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return {
        x: Math.round(b.x + scrollX),
        y: Math.round(b.y + scrollY),
        w: Math.round(b.width),
        h: Math.round(b.height),
      };
    };
    const header = document.querySelector("header");
    const footer = document.querySelector("footer");
    const main = document.querySelector("main");
    const anak = main
      ? [...main.children].slice(0, 12).map((el) => ({
          tag: el.tagName.toLowerCase(),
          cls: (el.className || "").toString().slice(0, 40),
          ...kotak(el),
        }))
      : [];
    return {
      tinggi: document.documentElement.scrollHeight,
      header: kotak(header),
      footer: kotak(footer),
      main: kotak(main),
      anak,
    };
  });

for (const [singkat, width, height] of DEVICES) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 700, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const [route, nama] of PAGES) {
    try {
      await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForTimeout(1500);
      const r = await ukur(page);
      console.log(JSON.stringify({ nama: `${nama}-${singkat}`, ...r }));
    } catch (err) {
      console.log(`GAGAL ${nama} ${err.message.slice(0, 80)}`);
    }
  }
  await ctx.close();
}

await browser.close();
