// Amplop respons dan penjaga bersama endpoint aplikasi di luar Better Auth.
// Dipakai route artikel, profil, dan forum supaya aturannya hanya ditulis sekali.
import { NextResponse, type NextRequest } from "next/server";
import { auth } from "./auth";

// Amplop galat semua endpoint aplikasi (lihat public/openapi.yaml).
export function apiError(message: string, status: number) {
  return NextResponse.json({ success: false, message }, { status });
}

// Penjaga operasi tulis yang hanya butuh sesi login, tanpa memeriksa role.
export async function requireUser(
  headers: Headers,
): Promise<{ ok: true; userId: string } | { ok: false; status: 401; message: string }> {
  const session = await auth.api.getSession({ headers });
  if (!session) return { ok: false, status: 401, message: "Belum login" };
  return { ok: true, userId: session.user.id };
}

// Tolak permintaan lintas situs dengan mencocokkan header Origin terhadap
// asal request. Origin hilang dianggap tidak cocok.
export function originOk(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  return origin !== null && origin === request.nextUrl.origin;
}
