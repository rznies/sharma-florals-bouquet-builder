import { query } from "./db";
import type { Flower, FlowerRole, Settings, ShopData, Wrap } from "./types";

export type SettingsRow = {
  shop_name: string;
  arranging_fee_paise: number;
  min_stems: number;
  max_stems: number;
};

export type FlowerRow = {
  id: number;
  name: string;
  slug: string;
  price_paise: number;
  stock: number;
  image_url: string;
  role: FlowerRole;
  active: boolean;
  sort_order: number;
};

export type WrapRow = {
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

export function mapSettings(row: SettingsRow): Settings {
  return {
    shopName: row.shop_name,
    arrangingFeePaise: row.arranging_fee_paise,
    minStems: row.min_stems,
    maxStems: row.max_stems,
  };
}

export function mapFlower(row: FlowerRow): Flower {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    pricePaise: row.price_paise,
    stock: row.stock,
    imageUrl: row.image_url,
    role: row.role,
    active: row.active,
    sortOrder: row.sort_order,
  };
}

export function mapWrap(row: WrapRow): Wrap {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    frontImage: row.front_image,
    backImage: row.back_image,
    bgFrom: row.bg_from,
    bgTo: row.bg_to,
    accent: row.accent,
    active: row.active,
    sortOrder: row.sort_order,
  };
}

export async function getPublicShop(): Promise<ShopData> {
  const [settingsRows, flowerRows, wrapRows] = await Promise.all([
    query<SettingsRow>(
      "SELECT shop_name, arranging_fee_paise, min_stems, max_stems FROM settings WHERE id = 1",
    ),
    query<FlowerRow>(
      `SELECT id, name, slug, price_paise, stock, image_url, role, active, sort_order
       FROM flowers
       WHERE active = TRUE AND stock > 0
       ORDER BY sort_order, id`,
    ),
    query<WrapRow>(
      `SELECT id, name, slug, front_image, back_image, bg_from, bg_to, accent, active, sort_order
       FROM wraps
       WHERE active = TRUE
       ORDER BY sort_order, id`,
    ),
  ]);

  return {
    settings: mapSettings(settingsRows[0]),
    flowers: flowerRows.map(mapFlower),
    wraps: wrapRows.map(mapWrap),
  };
}

export async function getPublicShopVersion(): Promise<string> {
  const rows = await query<{ version: string }>(
    `SELECT md5(
       COALESCE((SELECT to_jsonb(s)::text FROM (
         SELECT shop_name, arranging_fee_paise, min_stems, max_stems FROM settings WHERE id = 1
       ) s), '') ||
       COALESCE((SELECT string_agg(to_jsonb(f)::text, ',' ORDER BY id) FROM (
         SELECT id, name, price_paise, stock, image_url, role, active, sort_order FROM flowers
       ) f), '') ||
       COALESCE((SELECT string_agg(to_jsonb(w)::text, ',' ORDER BY id) FROM (
         SELECT id, name, slug, front_image, back_image, bg_from, bg_to, accent, active, sort_order FROM wraps
       ) w), '')
     ) AS version`,
  );
  return rows[0]?.version ?? "";
}

export async function getAdminShop(): Promise<ShopData> {
  const [settingsRows, flowerRows, wrapRows] = await Promise.all([
    query<SettingsRow>(
      "SELECT shop_name, arranging_fee_paise, min_stems, max_stems FROM settings WHERE id = 1",
    ),
    query<FlowerRow>(
      `SELECT id, name, slug, price_paise, stock, image_url, role, active, sort_order
       FROM flowers
       ORDER BY sort_order, id`,
    ),
    query<WrapRow>(
      `SELECT id, name, slug, front_image, back_image, bg_from, bg_to, accent, active, sort_order
       FROM wraps
       ORDER BY sort_order, id`,
    ),
  ]);

  return {
    settings: mapSettings(settingsRows[0]),
    flowers: flowerRows.map(mapFlower),
    wraps: wrapRows.map(mapWrap),
  };
}
