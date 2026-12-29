import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { apiError } from "@/lib/http";
import { settingsUpdateSchema } from "@/lib/schemas";
import { mapSettings } from "@/lib/shop";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const input = settingsUpdateSchema.parse(body);

    const rows = await query<{
      shop_name: string;
      arranging_fee_paise: number;
      min_stems: number;
      max_stems: number;
    }>(
      `UPDATE settings
       SET shop_name = $1, arranging_fee_paise = $2, min_stems = $3, max_stems = $4, updated_at = NOW()
       WHERE id = 1
       RETURNING shop_name, arranging_fee_paise, min_stems, max_stems`,
      [input.shopName, input.arrangingFeePaise, input.minStems, input.maxStems],
    );

    return NextResponse.json({ settings: mapSettings(rows[0]) });
  } catch (error) {
    return apiError(error);
  }
}
