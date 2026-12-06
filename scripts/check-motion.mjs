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
    count: document.querySelectorAll("#preloader .preloader__count").length,
    countText: document.querySelector("#preloader .preloader__count")?.textContent ?? null,
    countDisplay: (() => {
      const n = document.querySelector("#preloader .preloader__count");
      return n ? getComputedStyle(n).display : null;
    })(),
    logo: document.querySelectorAll("#preloader img").length,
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
  { name: "terang", colorScheme: "light", reducedMotion: "no-preference", curtain: "#0f172a", nav: true },
  { name: "gelap", colorScheme: "dark", reducedMotion: "no-preference", curtain: "#28344a" },
  { name: "reduce", colorScheme: "light", reducedMotion: "reduce", curtain: "#0f172a" },
];

mkdirSync(OUT, { recursive: true });

// Opasitas elemen intro yang benar-benar dianimasikan, null bila tidak ada.
// Elemen ini harus masih bergerak sampai layar penutup selesai bergerak.
const introOpacity = (page) =>
  page.evaluate(() => {
    const el = document.querySelector("#main [data-reveal][data-intro]");
    return el ? parseFloat(getComputedStyle(el).opacity) : null;
  });

const waitIntroDone = (page) =>
  page.waitForFunction(
    () => {
      const el = document.querySelector("#main [data-reveal][data-intro]");
      return !el || parseFloat(getComputedStyle(el).opacity) >= 0.99;
    },
    undefined,
    { timeout: 4000 },
  );

// Satu rangkaian = pergi ke /docs lalu kembali ke beranda. Diulang tiga kali
// beruntun supaya autoAlpha yang tertinggal akibat klik cepat ikut ketangkap.
async function checkCurtain(page) {
  const out = [];
  const panels = await page.$$eval("#curtain .curtain__panel", (els) => els.length);
  if (panels !== 2) out.push(`jumlah .curtain__panel ${panels} bukan 2`);

  for (let round = 1; round <= 3; round++) {
    for (const [href, path] of [
      ["/docs", "/docs"],
      ["/", "/"],
    ]) {
      const started = Date.now();
      await page.locator(`a[href="${href}"]`).first().click();
      await page.waitForFunction(
        (p) =>
          location.pathname === p &&
          getComputedStyle(document.getElementById("curtain")).visibility === "hidden",
        path,
        { timeout: 3000 },
      );
      const elapsed = Date.now() - started;
      if (elapsed > 3000) out.push(`putaran ${round} ${href} butuh ${elapsed}ms`);
      const progress = await page.$eval(".curtain__progress", (n) => getComputedStyle(n).display);
      if (progress !== "none") out.push(`putaran ${round} ${href} progress ${progress}`);
      const early = await introOpacity(page);
      if (early !== null) {
        if (early >= 0.99) {
          out.push(
            `putaran ${round} ${href} animasi intro sudah selesai saat tirai baru terangkat`,
          );
        }
        await waitIntroDone(page);
      }
    }
  }
  return out;
}

const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
let failed = 0;
let casesFailed = 0;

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
  const start = failed;
  try {
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: 60000 });
    const s = await page.evaluate(PROBE);
    await page.screenshot({ path: `${OUT}/${c.name}.png` });

    const expect = (cond, msg) => {
      if (!cond) fail(c.name, msg);
    };

    expect(s.curtain.toLowerCase() === c.curtain, `--curtain ${s.curtain} bukan ${c.curtain}`);
    expect(s.panelCount === 2, `jumlah .preloader__panel ${s.panelCount} bukan 2`);
    expect(s.count === 1, `jumlah .preloader__count ${s.count} bukan 1`);
    expect(/^\d{2}$/.test(String(s.countText)), `penghitung membuka ${s.countText} bukan dua angka`);
    // Angka itu fallback, jadi selama pemuatan normal dia harus masih tersembunyi.
    expect(s.countDisplay === "none", `penghitung tampil ${s.countDisplay} sebelum dibutuhkan`);
    expect(s.logo === 0, "logo masih ada di #preloader");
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
      // 00 bila pemuatan cepat sehingga fallback tak pernah muncul, 100 bila sempat jalan.
      const final = await page.$eval("#preloader .preloader__count", (n) => n.textContent);
      expect(
        final === "00" || final === "100",
        `penghitung berhenti di ${final} bukan 00 atau 100`,
      );
      // Onboarding baru saja selesai, animasi elemen belum boleh sudah berjalan.
      const early = await introOpacity(page);
      if (early !== null) {
        expect(
          early < 0.99,
          `animasi intro sudah selesai saat onboarding baru berakhir`,
        );
        await waitIntroDone(page);
      }
    }

    await page.screenshot({ path: `${OUT}/${c.name}-after.png` });
    if (c.nav) for (const msg of await checkCurtain(page)) fail(c.name, msg);
    console.log(`${failed > start ? "GAGAL   " : "ok      "}${c.name}  ${JSON.stringify(s)}`);
  } catch (err) {
    fail(c.name, err.message);
  }
  if (failed > start) casesFailed++;
  await ctx.close();
}

await browser.close();
console.log(`\nRingkasan: ${casesFailed} dari ${CASES.length} bermasalah. Screenshot: ${OUT}`);
process.exit(failed > 0 ? 1 : 0);
