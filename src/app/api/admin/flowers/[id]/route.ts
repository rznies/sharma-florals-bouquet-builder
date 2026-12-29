import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db";
import { apiError } from "@/lib/http";
import { flowerUpdateSchema } from "@/lib/schemas";
import { mapFlower, type FlowerRow } from "@/lib/shop";

export const dynamic = "force-dynamic";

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

    const stockChange =
      input.stock !== undefined && input.expectedStock !== undefined
        ? input.stock - input.expectedStock
        : 0;

    const updated = await withTransaction(async (tx) => {
      const current = await tx.query<FlowerRow>(
        `SELECT id, name, slug, price_paise, stock, image_url, role, active, sort_order
         FROM flowers WHERE id = $1 FOR UPDATE`,
        [id],
      );
      const row = current.rows[0];
      if (!row) return null;

      const nextStock = Math.max(0, Math.min(9999, row.stock + stockChange));
      if (stockChange !== 0) {
        values.push(nextStock);
        fields.push(`stock = $${values.length}`);
      }
      if (fields.length === 0) return row;

      values.push(id);
      const result = await tx.query<FlowerRow>(
        `UPDATE flowers SET ${fields.join(", ")}
         WHERE id = $${values.length}
         RETURNING id, name, slug, price_paise, stock, image_url, role, active, sort_order`,
        values,
      );
      return result.rows[0];
    });

    if (!updated) {
      return NextResponse.json({ error: "That flower does not exist." }, { status: 404 });
    }

    return NextResponse.json({ flower: mapFlower(updated) });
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
