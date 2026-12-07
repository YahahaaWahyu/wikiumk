// Ukur posisi elemen daun di dalam tiap halaman supaya bingkai FigCraft
// menaruh judul, paragraf, tombol, dan kartu pada koordinat yang benar.
// Jalankan dengan server hidup, hasil JSONL ke .capture/struct-*.jsonl.
import { chromium } from "playwright-core";
import { createWriteStream } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

const HALAMAN = [
  ["/", "home"],
  ["/beranda", "beranda"],
  ["/artikel/jadwal-uas-semester-ganjil", "artikel"],
  ["/login", "login"],
  ["/register", "register"],
  ["/docs", "docs"],
  ["/tentang", "tentang"],
  ["/halaman-tidak-ada", "notfound"],
];

const VIEW = process.env.VIEWS
  ? process.env.VIEWS.split(",").map((v) => {
      const [s, w, h] = v.split(":");
      return [s, Number(w), Number(h)];
    })
  : [
      ["d", 1440, 1120],
      ["m", 390, 844],
    ];

const ROUTES = process.env.ROUTES ? HALAMAN.filter(([, n]) => process.env.ROUTES.split(",").includes(n)) : HALAMAN;
const MAXD = Number(process.env.MAXD ?? 7);

const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });

const ukur = (page, maxd) =>
  page.evaluate((maxd) => {
    const out = [];
    const jalan = (el, d) => {
      if (d > maxd) return;
      const b = el.getBoundingClientRect();
      const w = Math.round(b.width);
      const h = Math.round(b.height);
      if (w > 0 && h > 0 && el.children.length === 0) {
        const txt = (el.textContent || "").trim().slice(0, 60);
        if (txt || el.tagName === "IMG" || el.tagName === "INPUT") {
          const cs = getComputedStyle(el);
          out.push({
            tag: el.tagName.toLowerCase(),
            txt,
            x: Math.round(b.x),
            y: Math.round(b.y + scrollY),
            w,
            h,
            fs: Math.round(parseFloat(cs.fontSize)),
          });
        }
      } else if (w > 0 && h > 0 && d <= 2) {
        out.push({ tag: "box", txt: "", x: Math.round(b.x), y: Math.round(b.y + scrollY), w, h, d });
      }
      for (const c of el.children) jalan(c, d + 1);
    };
    for (const sel of ["header", "main", "footer"]) {
      const el = document.querySelector(sel);
      if (el) jalan(el, 0);
    }
    return out;
  }, maxd);

for (const [singkat, width, height] of VIEW) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: width < 700 });
  const page = await ctx.newPage();
  for (const [route, nama] of ROUTES) {
    try {
      await page.goto(BASE + route, { waitUntil: "networkidle", timeout: 60000 });
      await page.waitForTimeout(1500);
      const items = await ukur(page, MAXD);
      const stream = createWriteStream(new URL(`../.capture/struct-${nama}-${singkat}.jsonl`, import.meta.url));
      stream.write(JSON.stringify({ route, nama, singkat, items }) + "\n");
      stream.end();
      console.log(`ok   struct ${nama}-${singkat} (${items.length})`);
    } catch (err) {
      console.log(`GAGAL ${nama} ${err.message.slice(0, 80)}`);
    }
  }
  await ctx.close();
}

await browser.close();
