import { query, withTransaction } from "./db";
import type { CreateRequestInput } from "./schemas";
import { mapFlower, mapWrap } from "./shop";
import type { BouquetRequest, Flower, RequestStem, RequestStatus, Wrap } from "./types";

type RequestRow = {
  id: number;
  customer_name: string;
  phone: string;
  card_message: string;
  wrap_id: number | null;
  wrap_name: string;
  wrap_slug: string;
  stems: RequestStem[];
  subtotal_paise: number;
  fee_paise: number;
  total_paise: number;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
};

export class RequestError extends Error {
  status: number;

  constructor(message: string, status = 400) {
    super(message);
    this.name = "RequestError";
    this.status = status;
  }
}

function mapRequest(row: RequestRow): BouquetRequest {
  return {
    id: row.id,
    customerName: row.customer_name,
    phone: row.phone,
    cardMessage: row.card_message,
    wrapId: row.wrap_id,
    wrapName: row.wrap_name,
    wrapSlug: row.wrap_slug,
    stems: row.stems,
    subtotalPaise: row.subtotal_paise,
    feePaise: row.fee_paise,
    totalPaise: row.total_paise,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

export async function listRequests(): Promise<BouquetRequest[]> {
  const rows = await query<RequestRow>(
    `SELECT id, customer_name, phone, card_message, wrap_id, wrap_name, wrap_slug,
            stems, subtotal_paise, fee_paise, total_paise, status, created_at, updated_at
     FROM requests
     ORDER BY created_at DESC, id DESC`,
  );
  return rows.map(mapRequest);
}

export async function createRequest(input: CreateRequestInput): Promise<BouquetRequest> {
  const merged = new Map<number, number>();
  for (const line of input.stems) {
    merged.set(line.flowerId, (merged.get(line.flowerId) ?? 0) + line.qty);
  }
  const wanted = Array.from(merged.entries());

  const created = await withTransaction(async (tx) => {
    const settingsResult = await tx.query<{
      arranging_fee_paise: number;
      min_stems: number;
      max_stems: number;
      shop_name: string;
    }>(
      `SELECT arranging_fee_paise, min_stems, max_stems, shop_name
       FROM settings WHERE id = 1 FOR UPDATE`,
    );
    const settings = settingsResult.rows[0];
    if (!settings) {
      throw new RequestError("The shop is not ready yet. Please try again.", 503);
    }

    const totalStems = wanted.reduce((sum, [, qty]) => sum + qty, 0);
    if (totalStems < settings.min_stems) {
      throw new RequestError(
        `Add at least ${settings.min_stems} ${settings.min_stems === 1 ? "stem" : "stems"} to send a request.`,
      );
    }
    if (totalStems > settings.max_stems) {
      throw new RequestError(`This bouquet can have at most ${settings.max_stems} stems.`);
    }

    const ids = wanted.map(([flowerId]) => flowerId);
    const flowerResult = await tx.query<{
      id: number;
      name: string;
      slug: string;
      price_paise: number;
      stock: number;
      image_url: string;
      role: "focal" | "filler" | "greenery";
      active: boolean;
      sort_order: number;
    }>(
      `SELECT id, name, slug, price_paise, stock, image_url, role, active, sort_order
       FROM flowers WHERE id = ANY($1::int[]) FOR UPDATE`,
      [ids],
    );

    const flowers = flowerResult.rows.map((row) =>
      mapFlower({
        id: row.id,
        name: row.name,
        slug: row.slug,
        price_paise: row.price_paise,
        stock: row.stock,
        image_url: row.image_url,
        role: row.role,
        active: row.active,
        sort_order: row.sort_order,
      }),
    );
    const byId = new Map<number, Flower>(flowers.map((flower) => [flower.id, flower]));

    const snapshots: RequestStem[] = [];
    let subtotalPaise = 0;

    for (const [flowerId, qty] of wanted) {
      const flower = byId.get(flowerId);
      if (!flower || !flower.active || flower.stock < qty) {
        throw new RequestError(
          "Some flowers just ran out. Please check your bouquet and try again.",
          409,
        );
      }

      snapshots.push({
        flowerId: flower.id,
        name: flower.name,
        slug: flower.slug,
        imageUrl: flower.imageUrl,
        role: flower.role,
        pricePaise: flower.pricePaise,
        qty,
      });
      subtotalPaise += flower.pricePaise * qty;
    }

    snapshots.sort((a, b) => {
      const aOrder = byId.get(a.flowerId)?.sortOrder ?? 0;
      const bOrder = byId.get(b.flowerId)?.sortOrder ?? 0;
      return aOrder - bOrder || a.flowerId - b.flowerId;
    });

    const wrapResult = await tx.query<{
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
    }>(
      `SELECT id, name, slug, front_image, back_image, bg_from, bg_to, accent, active, sort_order
       FROM wraps WHERE id = $1 FOR SHARE`,
      [input.wrapId],
    );
    const wrapRow = wrapResult.rows[0];
    const wrap: Wrap | null = wrapRow ? mapWrap(wrapRow) : null;
    if (!wrap || !wrap.active) {
      throw new RequestError("That wrap is not available now. Please choose another wrap.");
    }

    const feePaise = settings.arranging_fee_paise;
    const totalPaise = subtotalPaise + feePaise;
    const inserted = await tx.query<RequestRow>(
      `INSERT INTO requests
        (customer_name, phone, card_message, wrap_id, wrap_name, wrap_slug, stems,
         subtotal_paise, fee_paise, total_paise)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10)
       RETURNING id, customer_name, phone, card_message, wrap_id, wrap_name, wrap_slug,
                 stems, subtotal_paise, fee_paise, total_paise, status, created_at, updated_at`,
      [
        input.customerName,
        input.phone,
        input.cardMessage,
        wrap.id,
        wrap.name,
        wrap.slug,
        JSON.stringify(snapshots),
        subtotalPaise,
        feePaise,
        totalPaise,
      ],
    );

    for (const [flowerId, qty] of wanted) {
      await tx.query("UPDATE flowers SET stock = stock - $1 WHERE id = $2", [qty, flowerId]);
    }

    return mapRequest(inserted.rows[0]);
  });

  return created;
}

export async function updateRequestStatus(
  id: number,
  status: Exclude<RequestStatus, "pending">,
): Promise<BouquetRequest> {
  return withTransaction(async (tx) => {
    const existing = await tx.query<RequestRow>(
      `SELECT id, customer_name, phone, card_message, wrap_id, wrap_name, wrap_slug,
              stems, subtotal_paise, fee_paise, total_paise, status, created_at, updated_at
       FROM requests WHERE id = $1 FOR UPDATE`,
      [id],
    );
    const current = existing.rows[0];
    if (!current) {
      throw new RequestError("That request does not exist.", 404);
    }
    if (current.status !== "pending") {
      throw new RequestError("This request already has a final answer.", 409);
    }

    if (status === "declined") {
      for (const stem of current.stems) {
        await tx.query("UPDATE flowers SET stock = stock + $1 WHERE id = $2", [
          stem.qty,
          stem.flowerId,
        ]);
      }
    }

    const updated = await tx.query<RequestRow>(
      `UPDATE requests
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, customer_name, phone, card_message, wrap_id, wrap_name, wrap_slug,
                 stems, subtotal_paise, fee_paise, total_paise, status, created_at, updated_at`,
      [status, id],
    );

    return mapRequest(updated.rows[0]);
  });
}


