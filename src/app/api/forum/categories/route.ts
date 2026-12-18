import { connection, NextResponse } from "next/server";
import { apiError } from "@/lib/api";
import { listForumCategories } from "@/lib/forum";

// GET daftar flair kategori forum, terbuka untuk tamu.
export async function GET() {
  await connection();
  try {
    const data = await listForumCategories();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
