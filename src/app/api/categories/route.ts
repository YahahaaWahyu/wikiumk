import { NextResponse, type NextRequest } from "next/server";
import {
  apiError,
  createCategory,
  getCategories,
  parseCategoryInput,
  requireAdmin,
} from "@/lib/articles";
import { originOk } from "@/lib/api";

// GET daftar kategori (publik) dan POST buat kategori (admin).
export async function GET() {
  try {
    const data = await getCategories();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}

export async function POST(request: NextRequest) {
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
    const result = await createCategory(parsed.value.name);
    if (!result.ok) return apiError(result.message, result.status);
    return NextResponse.json({ success: true, data: result.data }, { status: 201 });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
