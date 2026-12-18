import { connection, NextResponse } from "next/server";
import { apiError, getCategories } from "@/lib/articles";

export async function GET() {
  await connection();
  try {
    const data = await getCategories();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error(error);
    return apiError("Terjadi kesalahan pada server", 500);
  }
}
