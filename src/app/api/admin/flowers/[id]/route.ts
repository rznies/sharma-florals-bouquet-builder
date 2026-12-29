import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { apiError } from "@/lib/http";
import { flowerUpdateSchema } from "@/lib/schemas";
import { mapFlower } from "@/lib/shop";

export const dynamic = "force-dynamic";

type FlowerRow = {
  id: number;
  name: string;
  slug: string;
  price_paise: number;
  stock: number;
  image_url: string;
  role: "focal" | "filler" | "greenery";
  active: boolean;
  sort_order: number;
};

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "That flower does not exist." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const input = flowerUpdateSchema.parse(body);

    const fields: string[] = [];
    const values: unknown[] = [];

    const map: Array<[keyof typeof input, string]> = [
      ["name", "name"],
      ["pricePaise", "price_paise"],
      ["stock", "stock"],
      ["imageUrl", "image_url"],
      ["role", "role"],
      ["active", "active"],
      ["sortOrder", "sort_order"],
    ];

    for (const [key, column] of map) {
      if (input[key] !== undefined) {
        values.push(input[key]);
        fields.push(`${column} = $${values.length}`);
      }
    }

    values.push(id);
    const rows = await query<FlowerRow>(
      `UPDATE flowers SET ${fields.join(", ")}
       WHERE id = $${values.length}
       RETURNING id, name, slug, price_paise, stock, image_url, role, active, sort_order`,
      values,
    );

    if (!rows[0]) {
      return NextResponse.json({ error: "That flower does not exist." }, { status: 404 });
    }

    return NextResponse.json({ flower: mapFlower(rows[0]) });
  } catch (error) {
    return apiError(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await context.params;
    const id = parseId(rawId);
    if (!id) {
      return NextResponse.json({ error: "That flower does not exist." }, { status: 404 });
    }
    const rows = await query<{ id: number }>(
      "DELETE FROM flowers WHERE id = $1 RETURNING id",
      [id],
    );
    if (!rows[0]) {
      return NextResponse.json({ error: "That flower does not exist." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
