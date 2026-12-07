// Ukur posisi setiap anak di dalam footer pada tiga lebar layar
// supaya komponen footer di FigCraft mengikuti tinggi dan jarak yang asli.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });

for (const [singkat, width, height] of [["d", 1440, 1120], ["t", 834, 1112], ["m", 390, 844]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 700, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/beranda", { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const f = document.querySelector("footer");
    if (!f) return null;
    const fb = f.getBoundingClientRect();
    const top = fb.y + scrollY;
    const satu = (el, d) => {
      const b = el.getBoundingClientRect();
      return {
        d,
        tag: el.tagName.toLowerCase(),
        txt: (el.textContent || "").trim().slice(0, 42),
        x: Math.round(b.x),
        y: Math.round(b.y + scrollY - top),
        w: Math.round(b.width),
        h: Math.round(b.height),
      };
    };
    const out = [];
    const jalan = (el, d) => {
      if (d > 5) return;
      const punya = el.children.length;
      if (!punya) { out.push(satu(el, d)); return; }
      out.push(satu(el, d));
      for (const c of el.children) jalan(c, d + 1);
    };
    jalan(f, 0);
    return { tinggi: Math.round(fb.height), isi: out };
  });
  console.log(JSON.stringify({ singkat, ...r }));
  await ctx.close();
}

await browser.close();
