// Ukur posisi elemen di dalam header dan panel navigasi ponsel
// supaya bingkai navbar di FigCraft menempatkan logo, tautan, dan tombol dengan benar.
// Jalankan dengan server hidup.
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });

const ukur = (page) =>
  page.evaluate(() => {
    const kotak = (el) => {
      const b = el.getBoundingClientRect();
      return {
        tag: el.tagName.toLowerCase(),
        txt: (el.textContent || "").trim().slice(0, 24),
        x: Math.round(b.x),
        y: Math.round(b.y + scrollY),
        w: Math.round(b.width),
        h: Math.round(b.height),
      };
    };
    const h = document.querySelector("header");
    const out = { header: kotak(h), anak: [] };
    const jalan = (el, d) => {
      if (d > 4) return;
      if (el !== h) out.anak.push({ d, ...kotak(el) });
      for (const c of el.children) jalan(c, d + 1);
    };
    jalan(h, 0);
    return out;
  });

for (const [singkat, width, height, route] of [
  ["d", 1440, 1120, "/"],
  ["m", 390, 844, "/"],
  ["admin", 1440, 1120, "/admin"],
]) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 700 });
  const page = await ctx.newPage();
  await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1500);
  const r = await ukur(page);
  console.log(JSON.stringify({ singkat, ...r }));
  if (singkat === "m") {
    await page.getByLabel("Buka menu navigasi").click();
    await page.waitForTimeout(1200);
    const sheet = await page.evaluate(() => {
      const el = document.querySelector("header [role='dialog'], header nav");
      if (!el) return null;
      const b = el.getBoundingClientRect();
      const isi = [...el.querySelectorAll("a,button")].map((a) => {
        const q = a.getBoundingClientRect();
        return { txt: (a.textContent || "").trim().slice(0, 24), x: Math.round(q.x), y: Math.round(q.y), w: Math.round(q.width), h: Math.round(q.height) };
      });
      return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), isi };
    });
    console.log(JSON.stringify({ sheet }));
  }
  await ctx.close();
}

await browser.close();
