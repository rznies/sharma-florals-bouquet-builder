import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db";
import { apiError } from "@/lib/http";
import { RequestError } from "@/lib/requests";
import { wrapUpdateSchema } from "@/lib/schemas";
import { mapWrap, type WrapRow } from "@/lib/shop";

export const dynamic = "force-dynamic";

const WRAP_COLUMNS =
  "id, name, slug, front_image, back_image, bg_from, bg_to, accent, active, sort_order";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "That wrap does not exist." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const input = wrapUpdateSchema.parse(body);

    const updated = await withTransaction(async (tx) => {
      const wraps = await tx.query<WrapRow>(
        `SELECT ${WRAP_COLUMNS} FROM wraps ORDER BY sort_order, id FOR UPDATE`,
      );
      const current = wraps.rows.find((wrap) => wrap.id === id);
      if (!current) return null;

      if (
        input.active === false &&
        !wraps.rows.some((wrap) => wrap.id !== id && wrap.active)
      ) {
        throw new RequestError("Keep at least one wrap active for customers.");
      }

      const result = await tx.query<WrapRow>(
        `UPDATE wraps SET name = $1, active = $2
         WHERE id = $3
         RETURNING ${WRAP_COLUMNS}`,
        [input.name ?? current.name, input.active ?? current.active, id],
      );
      return result.rows[0];
    });

    if (!updated) {
      return NextResponse.json({ error: "That wrap does not exist." }, { status: 404 });
    }

    return NextResponse.json({ wrap: mapWrap(updated) });
  } catch (error) {
    return apiError(error);
  }
}
