// Uji gerbang /admin: proxy (cookie), layout (role), dan penolakan role saat daftar.
// Butuh server dev hidup + akun seed: BASE_URL=http://localhost:3000 node scripts/auth-gate.test.mjs
import assert from "node:assert/strict";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
let lulus = 0;
const ok = (nama) => {
  lulus += 1;
  console.log(`ok ${lulus} ${nama}`);
};

// 1. Tanpa cookie → redirect ke login, membawa next.
{
  const r = await fetch(`${BASE}/admin`, { redirect: "manual" });
  assert.equal(r.status, 307, `status ${r.status}`);
  const loc = r.headers.get("location") ?? "";
  assert.ok(loc.includes("/login") && loc.includes("next=%2Fadmin"), `location ${loc}`);
  ok("tanpa cookie → /login?next=%2Fadmin");
}

// 2. Daftar membawa role:ADMIN → tidak pernah menjadi ADMIN
//    (diterima sebagai USER, atau ditolak server: FIELD_NOT_ALLOWED).
{
  const r = await fetch(`${BASE}/api/auth/sign-up/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({
      name: "Uji Naik Derajat",
      email: `naik-${Date.now()}@uji.invalid`,
      password: "katasandi123",
      role: "ADMIN",
    }),
  });
  const body = await r.json().catch(() => null);
  assert.notEqual(body?.user?.role, "ADMIN", `role hasil daftar: ${JSON.stringify(body)}`);
  ok(`sign-up role:ADMIN ditolak (${r.status} ${body?.code ?? `role=${body?.user?.role}`})`);
}

// 3. Login akun USER (seed) → /admin dialihkan ke beranda.
const masuk = async (email, password) => {
  const r = await fetch(`${BASE}/api/auth/sign-in/email`, {
    method: "POST",
    headers: { "content-type": "application/json", origin: BASE },
    body: JSON.stringify({ email, password }),
  });
  assert.ok(r.ok, `masuk gagal: ${r.status}`);
  const cookie = (r.headers.getSetCookie?.() ?? []).map((c) => c.split(";")[0]).join("; ");
  assert.ok(cookie, "respons tanpa cookie sesi");
  return cookie;
};
{
  const cookie = await masuk("student@dev.com", "student123");
  const r = await fetch(`${BASE}/admin`, { headers: { cookie }, redirect: "manual" });
  assert.equal(r.status, 307, `status user biasa ${r.status}`);
  const loc = r.headers.get("location") ?? "";
  assert.ok(loc.endsWith("/beranda"), `location user biasa ${loc}`);
  ok("user biasa → /admin dialihkan ke /beranda");
}

// 4. Login akun ADMIN (seed) → /admin 200.
{
  const cookie = await masuk("admin@dev.com", "admin123");
  const r = await fetch(`${BASE}/admin`, { headers: { cookie }, redirect: "manual" });
  assert.equal(r.status, 200, `status admin ${r.status}`);
  ok("admin → /admin 200");
}

console.log(`\nTOTAL: ${lulus} pemeriksaan lulus ✓`);
