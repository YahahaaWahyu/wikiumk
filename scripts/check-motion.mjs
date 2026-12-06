// Audit onboarding preloader: buka beranda pada tiga kombinasi tema dan motion,
// pastikan preloader tampil lalu hilang sendiri, markup lama sudah tidak ada,
// dan warna panel mengikuti variabel --curtain. Jalankan dengan server hidup.
//   CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" node scripts/check-motion.mjs
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "/data/data/com.termux/files/usr/bin/chromium-browser";
const OUT = process.env.OUT_DIR ?? "C:/Users/Lenovo/AppData/Local/Temp/opencode/motion";

// Kasus diperiksa saat preloader masih terlihat, tepat setelah domcontentloaded.
const PROBE = `(() => {
  const html = document.documentElement;
  const pre = document.getElementById("preloader");
  const main = document.querySelector(".preloader__panel--main");
  return {
    hasPreloading: html.classList.contains("is-preloading"),
    dark: html.classList.contains("dark"),
    preloaderDisplay: pre ? getComputedStyle(pre).display : null,
    panelCount: document.querySelectorAll(".preloader__panel").length,
    legacyCount: document.querySelectorAll(".preloader__count").length,
    legacyGrid: document.querySelectorAll(".preloader__grid").length,
    mainBg: main ? getComputedStyle(main).backgroundColor : null,
    curtain: getComputedStyle(html).getPropertyValue("--curtain").trim(),
  };
})()`;

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
};

const CASES = [
  { name: "terang", colorScheme: "light", reducedMotion: "no-preference", curtain: "#0f172a" },
  { name: "gelap", colorScheme: "dark", reducedMotion: "no-preference", curtain: "#28344a" },
  { name: "reduce", colorScheme: "light", reducedMotion: "reduce", curtain: "#0f172a" },
];

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
let failed = 0;

const fail = (name, msg) => {
  failed++;
  console.log(`GAGAL   ${name}  ${msg}`);
};

for (const c of CASES) {
  const ctx = await browser.newContext({
    colorScheme: c.colorScheme,
    reducedMotion: c.reducedMotion,
    viewport: { width: 1440, height: 900 },
  });
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    const s = await page.evaluate(PROBE);
    await page.screenshot({ path: `${OUT}/${c.name}.png` });

    const expect = (cond, msg) => {
      if (!cond) fail(c.name, msg);
    };

    expect(s.curtain.toLowerCase() === c.curtain, `--curtain ${s.curtain} bukan ${c.curtain}`);
    expect(s.panelCount === 2, `jumlah .preloader__panel ${s.panelCount} bukan 2`);
    expect(s.legacyCount === 0, ".preloader__count masih ada di DOM");
    expect(s.legacyGrid === 0, ".preloader__grid masih ada di DOM");
    if (s.mainBg) {
      expect(s.mainBg === rgb(s.curtain), `panel utama ${s.mainBg} tidak sama dengan --curtain`);
    }

    if (c.reducedMotion === "reduce") {
      expect(!s.hasPreloading, "is-preloading tetap ditambahkan pada reduced motion");
      expect(s.preloaderDisplay === "none", `#preloader display ${s.preloaderDisplay} bukan none`);
    } else {
      expect(s.hasPreloading, "is-preloading tidak ditambahkan saat pemuatan penuh");
      // Preloader dilepas oleh timer sendiri bila bundle gagal, jadi batasnya
      // sedikit di atas timer 3000 milidetik pada inline script.
      await page.waitForFunction(
        () => !document.documentElement.classList.contains("is-preloading"),
        { timeout: 5000 },
      );
      const after = await page.evaluate(
        () => getComputedStyle(document.getElementById("preloader")).display,
      );
      expect(after === "none", `#preloader masih ${after} setelah selesai`);
    }

    await page.screenshot({ path: `${OUT}/${c.name}-after.png` });
    console.log(`${failed ? "" : "ok      "}${c.name}  ${JSON.stringify(s)}`);
  } catch (err) {
    fail(c.name, err.message);
  }
  await ctx.close();
}

await browser.close();
console.log(`\nRingkasan: ${failed} dari ${CASES.length} bermasalah. Screenshot: ${OUT}`);
process.exit(failed > 0 ? 1 : 0);
