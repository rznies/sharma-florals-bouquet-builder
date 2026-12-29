import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { apiError } from "@/lib/http";
import { wrapUpdateSchema } from "@/lib/schemas";
import { mapWrap } from "@/lib/shop";

export const dynamic = "force-dynamic";

type WrapRow = {
  id: number;
  name: string;
  slug: string;
  front_image: string;
  back_image: string;
  bg_from: string;
  bg_to: string;
  accent: string;
  active: boolean;
  sort_order: number;
};

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "That wrap does not exist." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const input = wrapUpdateSchema.parse(body);

    if (input.active === false) {
      const activeCount = await query<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM wraps WHERE active = TRUE AND id <> $1",
        [id],
      );
      if ((activeCount[0]?.count ?? 0) === 0) {
        return NextResponse.json(
          { error: "Keep at least one wrap active for customers." },
          { status: 400 },
        );
      }
    }

    const rows = await query<WrapRow>(
      `UPDATE wraps
       SET name = COALESCE($1, name), active = COALESCE($2, active)
       WHERE id = $3
       RETURNING id, name, slug, front_image, back_image, bg_from, bg_to, accent, active, sort_order`,
      [input.name ?? null, input.active ?? null, id],
    );

    if (!rows[0]) {
      return NextResponse.json({ error: "That wrap does not exist." }, { status: 404 });
    }

    return NextResponse.json({ wrap: mapWrap(rows[0]) });
  } catch (error) {
    return apiError(error);
  }
}
