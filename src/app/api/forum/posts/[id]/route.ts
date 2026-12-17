import { NextResponse, type NextRequest } from "next/server";
import { apiError, optionalUserId } from "@/lib/api";
import { getForumPost } from "@/lib/forum";

// GET satu postingan lengkap, terbuka untuk tamu.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const post = await getForumPost(id, await optionalUserId(request.headers));
    if (!post) return apiError("Postingan tidak ditemukan", 404);
    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
