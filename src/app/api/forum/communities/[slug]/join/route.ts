import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { apiError, originOk, requireUser } from "@/lib/api";
import { toggleForumMembership } from "@/lib/forum";

// POST bergabung atau keluar dari komunitas, status keanggotaan ditentukan
// server dari baris keanggotaan yang sudah ada.
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const guard = await requireUser(request.headers);
  if (!guard.ok) return apiError(guard.message, guard.status);
  if (!originOk(request)) return apiError("Origin tidak cocok", 403);

  try {
    const result = await toggleForumMembership(slug, guard.userId);
    if (!result) return apiError("Komunitas tidak ditemukan", 404);
    revalidateTag("forum-communities", { expire: 0 });
    revalidateTag(`forum-community-${slug}`, { expire: 0 });
    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
