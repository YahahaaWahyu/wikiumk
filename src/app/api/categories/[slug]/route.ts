import { NextResponse, type NextRequest } from "next/server";
import {
  apiError,
  deleteCategory,
  parseCategoryInput,
  renameCategory,
  requireAdmin,
} from "@/lib/articles";
import { originOk } from "@/lib/api";

type Params = { params: Promise<{ slug: string }> };

// PATCH ubah nama kategori dan DELETE hapus kategori, keduanya untuk admin.
// Kategori berisi artikel ditolak dengan 409 supaya pengguna melihat peringatan
// sebelum artikel di dalamnya ikut terhapus (lihat SCRUM-15).
export async function PATCH(request: NextRequest, { params }: Params) {
  if (!originOk(request)) return apiError("Origin tidak cocok", 403);

  const guard = await requireAdmin(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Body harus objek JSON", 400);
  }

  const parsed = parseCategoryInput(body);
  if (!parsed.ok) return apiError(parsed.message, 400);

  try {
    const { slug } = await params;
    const data = await renameCategory(slug, parsed.value.name);
    if (!data) return apiError("Kategori tidak ditemukan", 404);
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  if (!originOk(request)) return apiError("Origin tidak cocok", 403);

  const guard = await requireAdmin(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);

  try {
    const { slug } = await params;
    const result = await deleteCategory(slug);
    if (!result.ok) return apiError(result.message, result.status);
    return NextResponse.json({ success: true, data: { slug: result.slug } });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
