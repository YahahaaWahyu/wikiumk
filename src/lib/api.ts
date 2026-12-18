// Amplop respons dan penjaga bersama endpoint aplikasi di luar Better Auth.
// Dipakai route artikel, profil, dan forum supaya aturannya hanya ditulis sekali.
import { NextResponse, type NextRequest } from "next/server";
import { auth, configuredSiteOrigin } from "./auth";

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

// Membaca id pengguna dari sesi bila tersedia tanpa menggagalkan rute baca publik.
export async function optionalUserId(headers: Headers): Promise<string | undefined> {
  if (!headers.get("cookie")) return undefined;
  const session = await auth.api.getSession({ headers }).catch(() => null);
  return session?.user.id;
}

// Tolak permintaan lintas situs dengan mencocokkan header Origin terhadap
// asal request atau NEXT_PUBLIC_SITE_URL (saat di belakang tunnel/proksi).
export function originOk(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  if (origin === request.nextUrl.origin) return true;
  return origin === configuredSiteOrigin();
}

// Kode galat Prisma (misalnya P2002 bentrok unik atau P2025 baris tidak ada).
export function prismaErrorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("code" in error)) return undefined;
  const code = (error as { code?: unknown }).code;
  return typeof code === "string" ? code : undefined;
}
