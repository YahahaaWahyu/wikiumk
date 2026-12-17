import { NextResponse, type NextRequest } from "next/server";
import { apiError } from "@/lib/api";
import { auth } from "@/lib/auth";
import { getForumPost } from "@/lib/forum";

// GET satu postingan lengkap, terbuka untuk tamu.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const session = await auth.api.getSession({ headers: request.headers }).catch(() => null);
    const post = await getForumPost(id, session?.user.id);
    if (!post) return apiError("Postingan tidak ditemukan", 404);
    return NextResponse.json({ success: true, data: post });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
