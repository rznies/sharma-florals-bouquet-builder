import { NextResponse } from "next/server";
import { apiError } from "@/lib/http";
import { getPublicShopVersion } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const version = await getPublicShopVersion();
    return NextResponse.json({ version }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiError(error);
  }
}
