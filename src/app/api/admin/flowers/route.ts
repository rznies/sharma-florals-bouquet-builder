import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { apiError } from "@/lib/http";
import { flowerCreateSchema } from "@/lib/schemas";
import { mapFlower } from "@/lib/shop";
import { slugify, uniqueSlug } from "@/lib/slug";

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

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const input = flowerCreateSchema.parse(body);
    const existing = await query<{ slug: string; sort_order: number }>(
      "SELECT slug, sort_order FROM flowers",
    );
    const slug = uniqueSlug(
      slugify(input.name),
      existing.map((row) => row.slug),
    );
    const nextSort =
      input.sortOrder ??
      existing.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;

    const rows = await query<FlowerRow>(
      `INSERT INTO flowers (name, slug, price_paise, stock, image_url, role, active, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, slug, price_paise, stock, image_url, role, active, sort_order`,
      [
        input.name,
        slug,
        input.pricePaise,
        input.stock,
        input.imageUrl,
        input.role,
        input.active,
        nextSort,
      ],
    );

    return NextResponse.json({ flower: mapFlower(rows[0]) }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
