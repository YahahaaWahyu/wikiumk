import { NextResponse, type NextRequest } from "next/server";
import { apiError, originOk, requireUser } from "@/lib/api";
import { auth } from "@/lib/auth";
import { parseProfileInput } from "@/lib/profile-input";

// POST ubah nama profil pengguna. Kata sandi dan sesi tetap ditangani oleh
// endpoint bawaan Better Auth, jadi route ini hanya membungkus update-user
// dengan validasi dan amplop aplikasi.
export async function POST(request: NextRequest) {
  const guard = await requireUser(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);
  if (!originOk(request)) return apiError("Origin tidak cocok", 403);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Body harus objek JSON", 400);
  }

  const parsed = parseProfileInput(body);
  if (!parsed.ok) return apiError(parsed.message, 400);

  try {
    // returnHeaders supaya cookie sesi berisi nama baru ikut terkirim, sehingga
    // refetch() di halaman profil memperbarui Navbar tanpa memuat ulang.
    const { headers } = await auth.api.updateUser({
      body: { name: parsed.value.name },
      headers: request.headers,
      returnHeaders: true,
    });
    return NextResponse.json(
      { success: true, data: { name: parsed.value.name } },
      { status: 200, headers },
    );
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
