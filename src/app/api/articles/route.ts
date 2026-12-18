import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import {
  apiError,
  createArticle,
  parseArticleInput,
  requireAdmin,
  searchArticles,
  categoryExists,
} from "@/lib/articles";
import { PER_PAGE } from "@/lib/data";

// GET daftar artikel (publik) dan POST buat artikel (admin).
export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const q = sp.get("q");
    const category = sp.get("category") ?? undefined;
    const page = Number(sp.get("page") ?? 1);
    const perPage = Number(sp.get("perPage") ?? PER_PAGE);

    if (q && q.length > 100) return apiError("Kata kunci maksimal 100 karakter", 400);
    if (!Number.isInteger(page) || page < 1) return apiError("Halaman tidak valid", 400);
    if (!Number.isInteger(perPage) || perPage < 1 || perPage > 50) {
      return apiError("perPage harus antara 1 dan 50", 400);
    }

    const result = await searchArticles(q ?? undefined, category, page, perPage);
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}

export async function POST(request: NextRequest) {
  const guard = await requireAdmin(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError("Body harus objek JSON", 400);
  }

  const parsed = parseArticleInput(body);
  if (!parsed.ok) return apiError(parsed.message, 400);
  if (!(await categoryExists(parsed.value.category))) {
    return apiError("Kategori tidak ditemukan", 400);
  }

  try {
    const article = await createArticle(parsed.value, guard.userId);
    revalidateTag("articles", { expire: 0 });
    revalidateTag("categories", { expire: 0 });
    return NextResponse.json({ success: true, data: article }, { status: 201 });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
