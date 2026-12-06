// Audit gerak pada berbagai kecepatan jaringan. Throttle lewat CDP lalu rekam
// satu garis waktu per halaman, kapan preloader habis, kapan penghitung
// fallback muncul, kapan isi terlihat, dan kapan tirai selesai terangkat.
// Jalankan dengan server hidup.
//   CHROMIUM_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe" node scripts/check-network-motion.mjs
import { chromium } from "playwright-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROMIUM =
  process.env.CHROMIUM_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

// byte per detik dan milidetik, format Network.emulateNetworkConditions milik CDP.
// edge 60 kbps sengaja tidak dipakai, bundel JS sudah ratusan KB jadi angkanya
// cuma mencerminkan ukuran bundel, bukan perilaku gerak.
const LINKS = [
  { name: "tanpa-hambatan", download: 0, upload: 0, latency: 0 },
  { name: "fast-3g", download: (1.6 * 1024 * 1024) / 8, upload: (750 * 1024) / 8, latency: 150 },
  { name: "slow-3g", download: (400 * 1024) / 8, upload: (400 * 1024) / 8, latency: 400 },
];

const STEP = 150;
const CAP = 90_000;
// Waktu tambahan setelah syarat berhenti terpenuhi untuk menangkap animasi yang
// diulang oleh pemanggilan enter kedua.
const SETTLE = 1000;

// document bisa masih kosong saat navigasi sangat lambat, jadi dibungkus.
const snapshot = (page) =>
  page
    .evaluate(() => {
      const html = document.documentElement;
      if (!html) return null;
      const count = document.querySelector("#preloader .preloader__count");
      // Cuma elemen yang memang dianimasikan lewat autoAlpha. Pembungkos
      // data-intro polos tidak diutak-atik initReveals dan data-split tidak
      // mengubah opacity elemennya, keduanya bikin pembacaan selalu 1.
      const el = document.querySelector("#main [data-reveal][data-intro]");
      const curtain = document.getElementById("curtain");
      return {
        booted: html.classList.contains("is-booted"),
        preloading: html.classList.contains("is-preloading"),
        count: count ? getComputedStyle(count).display : null,
        countInline: count ? count.style.display : null,
        op: el ? Number(getComputedStyle(el).opacity) : null,
        curtain: curtain ? getComputedStyle(curtain).visibility : null,
      };
    })
    .catch(() => null);

// Rekam satu garis waktu sampai syarat berhenti terpenuhi. Kunci yang sudah
// tercatat tidak ditimpa sehingga dapat dipakai sebagai jarak waktu antar peristiwa.
async function record(page, start, until) {
  const first = {};
  const note = (key, ok) => {
    if (ok && !(key in first)) first[key] = Date.now() - start;
  };
  let last = null;
  let stop = null;
  let lowestAfterDone = 1;
  // Opacity 1 bermakna selesai hanya setelah initReveals sempat memasang
  // from-state. Ambangnya longgar karena masa from-state cuma belasan milidetik
  // kalau preloader sudah lepas lebih dulu sehingga sampel 150ms bisa lolos.
  let hidden = false;
  let full = false;
  while (Date.now() - start < CAP) {
    const s = await snapshot(page);
    if (s) {
      last = s;
      const op = s.op;
      const covered = s.preloading || s.curtain === "visible";
      if (op !== null && op < 0.98) hidden = true;
      // Penuh hanya dihitung saat penutup sudah terbuka, supaya opacity alami
      // sebelum boot tidak dianggap isi yang sempat tampil utuh.
      if (op !== null && op >= 0.99 && !covered) full = true;
      note("booted", s.booted);
      note("preloaderEnd", s.preloading === false);
      note("countShown", s.booted && s.count !== null && s.count !== "none");
      note("contentShown", !covered && op !== null && op > 0.01);
      // Isi yang sudah penuh lalu redup lagi selama penutup terbuka berarti
      // initPage mengulang from-state setelah halaman sempat tampil utuh.
      note("dim", full && !covered && op !== null && op < 0.95);
      note("contentDone", hidden && op !== null && op >= 0.99);
      note("curtainHidden", s.curtain === "hidden");
      if (stop !== null && first.contentDone !== undefined && op !== null) {
        lowestAfterDone = Math.min(lowestAfterDone, op);
      }
    }
    if (stop === null && until(first, s)) stop = Date.now();
    if (stop !== null && Date.now() - stop >= SETTLE) break;
    await page.waitForTimeout(STEP);
  }
  return { first, lowestAfterDone, last };
}

const settle = (s) => s && s.op !== null && s.op >= 0.99;
const navDone = (first, s) =>
  first.curtainHidden !== undefined && (!s || s.op === null || settle(s));

// Tiga kemungkinan urutan: penutup buka lalu isi muncul (wajar), penutup buka
// lalu isi hilang lagi (initPage mengulang dari-state setelah penutup terbuka),
// dan isi tidak pernah muncul sama sekali.
const revealGap = (f) => {
  const { contentShown: shown, dim } = f;
  if (shown === undefined) return dim === undefined ? null : "isi tidak pernah muncul kembali";
  if (dim === undefined) return null;
  if (dim > shown) return `isi pudar ${dim - shown}ms setelah sempat muncul`;
  const gap = shown - dim;
  return gap > 500 ? `layar kosong ${gap}ms setelah penutup buka` : null;
};

const readCount = (page) =>
  page.$eval("#preloader .preloader__count", (n) => ({
    display: getComputedStyle(n).display,
    inline: n.style.display,
    text: n.textContent,
  }));

const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
let bad = 0;

for (const link of LINKS) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const problems = [];
  page.on("pageerror", (e) => problems.push(`error ${e.message.slice(0, 90)}`));

  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: link.latency,
    downloadThroughput: link.download,
    uploadThroughput: link.upload,
  });

  let load = null;
  let home = null;
  let countEnd = null;
  try {
    const t0 = Date.now();
    await page.goto(BASE + "/", { waitUntil: "domcontentloaded", timeout: CAP });
    load = await record(page, t0, (f, s) => settle(s) && f.booted !== undefined && f.preloaderEnd !== undefined);

    if (load.first.preloaderEnd === undefined) problems.push("preloader tidak pernah lepas");
    if (load.first.contentShown === undefined) problems.push("isi halaman tidak pernah terlihat");
    if (load.first.contentDone === undefined) problems.push("isi halaman tidak pernah penuh");

    const loadGap = revealGap(load.first);
    if (loadGap) problems.push(loadGap);
    // Intro yang sudah selesai sebelum penutup pergi berarti bermain di baliknya.
    if (load.first.contentDone !== undefined && load.first.preloaderEnd !== undefined) {
      if (load.first.contentDone < load.first.preloaderEnd - STEP) {
        problems.push(
          `intro selesai ${load.first.preloaderEnd - load.first.contentDone}ms sebelum preloader habis`,
        );
      }
    }

    const countShownAt = load.first.countShown;
    if (load.lowestAfterDone < 0.5) {
      problems.push(`intro turun ke ${load.lowestAfterDone} setelah penuh, kemungkinan enter jalan dua kali`);
    }
    countEnd = await readCount(page);
    if (countEnd.text !== "100" && countEnd.display !== "none") {
      // Rekaman bisa berhenti di tengah animasi angka, beri waktu sejakutnya.
      await page.waitForTimeout(2500);
      countEnd = await readCount(page);
    }
    if (countShownAt !== undefined && countEnd.text !== "100") {
      problems.push(`penghitung terhenti di ${JSON.stringify(countEnd)}`);
    }

    // Tunggu tirai menutup dulu supaya pembacaan pertama tidak menangkap layar terangkat.
    const cover = () =>
      page.waitForFunction(
        () => {
          const c = document.getElementById("curtain");
          return c && getComputedStyle(c).visibility === "visible";
        },
        undefined,
        { timeout: 60000 },
      );

    await page.locator('a[href="/docs"]').first().click();
    await cover();
    const nav = Date.now();
    const trip = await record(page, nav, navDone);
    if (trip.first.curtainHidden === undefined) problems.push("tirai tidak pernah terangkat");

    // Kembali ke beranda supaya intro elemen benar-benar ikut terukur.
    await page.locator('a[href="/"]').first().click();
    await cover();
    const back = Date.now();
    home = await record(page, back, navDone);
    if (home.first.curtainHidden === undefined) problems.push("tirai pulang tidak terangkat");
    if (home.first.contentDone === undefined) problems.push("intro pulang tidak pernah penuh");
    const homeGap = revealGap(home.first);
    if (homeGap) problems.push(homeGap);
    if (home.first.contentDone !== undefined && home.first.curtainHidden !== undefined) {
      if (home.first.contentDone < home.first.curtainHidden - STEP) {
        problems.push(
          `intro pulang selesai ${home.first.curtainHidden - home.first.contentDone}ms sebelum tirai terangkat`,
        );
      }
    }
    if (home.lowestAfterDone < 0.5) {
      problems.push(`intro pulang turun ke ${home.lowestAfterDone} setelah penuh, enter kemungkinan jalan dua kali`);
    }

    console.log(
      `${problems.length ? "GAGAL   " : "ok      "}${link.name.padEnd(14)}` +
        ` preloader=${load.first.preloaderEnd ?? "-"}ms` +
        ` isi=${load.first.contentShown ?? "-"}ms` +
        ` isi-penuh=${load.first.contentDone ?? "-"}ms` +
        ` pudar=${load.first.dim ?? "-"}` +
        ` angka=${countShownAt !== undefined ? `${countShownAt}ms/${countEnd.text}` : "tidak"}` +
        ` tirai=${trip.first.curtainHidden ?? "-"}ms` +
        ` intro-pulang=${home.first.contentShown ?? "-"}ms`,
    );
  } catch (err) {
    problems.push(err.message);
    console.log(`GAGAL   ${link.name.padEnd(14)} ${err.message}`);
  }

  for (const p of problems) {
    bad++;
    console.log(`        - ${p}`);
  }
  if (problems.length) {
    console.log(`        ${JSON.stringify({ load: load?.first, home: home?.first, countEnd })}`);
  }
  await ctx.close();
}

await browser.close();
console.log(`\nRingkasan: ${bad} masalah dari ${LINKS.length} kondisi jaringan.`);
process.exit(bad > 0 ? 1 : 0);
