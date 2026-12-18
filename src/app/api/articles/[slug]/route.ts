import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import {
  apiError,
  categoryExists,
  deleteArticle,
  findArticle,
  parseArticleInput,
  requireAdmin,
  updateArticle,
} from "@/lib/articles";

type Params = { params: Promise<{ slug: string }> };

// GET tidak menambah readCount supaya bisa di-cache (lihat openapi.yaml).
export async function GET(_request: NextRequest, { params }: Params) {
  try {
    const { slug } = await params;
    const article = await findArticle(slug);
    if (!article) return apiError("Artikel tidak ditemukan", 404);
    return NextResponse.json({ success: true, data: article });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}

export async function PUT(request: NextRequest, { params }: Params) {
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
    const { slug } = await params;
    const article = await updateArticle(slug, parsed.value);
    if (!article) return apiError("Artikel tidak ditemukan", 404);
    revalidateTag("articles", { expire: 0 });
    revalidateTag("categories", { expire: 0 });
    revalidateTag(`article-${slug}`, { expire: 0 });
    return NextResponse.json({ success: true, data: article });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const guard = await requireAdmin(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);

  try {
    const { slug } = await params;
    const removed = await deleteArticle(slug);
    if (!removed) return apiError("Artikel tidak ditemukan", 404);
    revalidateTag("articles", { expire: 0 });
    revalidateTag("categories", { expire: 0 });
    revalidateTag(`article-${slug}`, { expire: 0 });
    return NextResponse.json({ success: true, data: { message: "Artikel dihapus" } });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
