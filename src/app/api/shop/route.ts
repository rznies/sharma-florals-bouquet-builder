import { NextResponse } from "next/server";
import { apiError } from "@/lib/http";
import { getPublicShop, getPublicShopVersion } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [shop, version] = await Promise.all([getPublicShop(), getPublicShopVersion()]);
    return NextResponse.json(
      { ...shop, version },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
