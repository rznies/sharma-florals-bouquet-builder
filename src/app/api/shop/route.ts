import { NextResponse } from "next/server";
import { apiError } from "@/lib/http";
import { getPublicShop } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const shop = await getPublicShop();
    return NextResponse.json(shop, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return apiError(error);
  }
}
