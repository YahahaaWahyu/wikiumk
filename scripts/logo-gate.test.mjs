// Gerbang logo (SCRUM-41): /logo.svg dilayani, navbar & footer merender logo,
// halaman 404 ikut. Jalankan dengan server dev hidup:
//   node scripts/logo-gate.test.mjs
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let lulus = 0;
const ok = (nama) => {
  lulus += 1;
  console.log(`ok ${lulus} ${nama}`);
};

const tagLogo = (html) => html.match(/<img[^>]+src="\/logo\.svg"[^>]*>/g) ?? [];

// 1. Jalur literal AC: public/logo.svg harus dilayani.
{
  const r = await fetch(`${BASE}/logo.svg`);
  assert.equal(r.status, 200, `GET /logo.svg → ${r.status}`);
  ok("GET /logo.svg 200");
}

// 2. Beranda: logo di navbar (h-14, shrink-0) dan footer (h-10), alt benar.
{
  const html = await (await fetch(`${BASE}/`)).text();
  const tags = tagLogo(html);
  assert.ok(
    tags.some((t) => t.includes("h-14") && t.includes("shrink-0")),
    `navbar: img h-14 shrink-0 tidak ada (tag: ${tags.length})`,
  );
  assert.ok(
    tags.some((t) => t.includes('class="h-10 w-auto"')),
    `footer: img h-10 tidak ada (tag: ${tags.length})`,
  );
  assert.ok(tags.every((t) => t.includes('alt="Logo Wiki UMK"')), "alt Logo Wiki UMK wajib di semua tag");
  ok(`beranda: logo navbar + footer (${tags.length} tag)`);
}

// 3. Halaman 404: logo tampil via Navbar+Footer.
{
  const r = await fetch(`${BASE}/halaman-tidak-ada`);
  assert.equal(r.status, 404, `status 404 → ${r.status}`);
  const tags = tagLogo(await r.text());
  assert.ok(tags.some((t) => t.includes("h-14")), `404: logo navbar tidak ada (tag: ${tags.length})`);
  ok("halaman 404 menampilkan logo");
}

// 4. Tab browser: ikon <head> = logo SVG (app/icon.svg, bukan favicon template).
{
  const html = await (await fetch(`${BASE}/`)).text();
  const link = html.match(/<link rel="icon" href="\/icon\.svg\?[^"]*"[^>]*>/);
  assert.ok(link, "link rel=icon ke /icon.svg? (ikon SVG logo) tidak ada di <head>");
  const href = link[0].match(/href="([^"]+)"/)[1];
  const r = await fetch(`${BASE}${href}`);
  assert.equal(r.status, 200, `GET ${href} → ${r.status}`);
  assert.match(r.headers.get("content-type") ?? "", /image\/svg\+xml/, "tipe ikon harus image/svg+xml");
  assert.ok((await r.text()).includes("<svg"), "isi ikon bukan SVG");
  ok(`tab: ikon = logo SVG (${href})`);
}

console.log(`\nTOTAL: ${lulus} pemeriksaan lulus ✓`);
