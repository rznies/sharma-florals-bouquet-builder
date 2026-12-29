import { createDbPool } from "./db-client.mjs";
import { defaultSettings, flowers, wraps } from "./seed-data.mjs";

const pool = await createDbPool(process.env.DATABASE_URL);

async function reset() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("DELETE FROM requests");
    await client.query("DELETE FROM flowers WHERE slug <> ALL($1::text[])", [
      flowers.map((flower) => flower.slug),
    ]);

    await client.query(
      `UPDATE settings
       SET shop_name = $1, arranging_fee_paise = $2, min_stems = $3, max_stems = $4, updated_at = NOW()
       WHERE id = 1`,
      [
        defaultSettings.shopName,
        defaultSettings.arrangingFeePaise,
        defaultSettings.minStems,
        defaultSettings.maxStems,
      ],
    );

    for (const flower of flowers) {
      await client.query(
        `INSERT INTO flowers (name, slug, price_paise, stock, image_url, role, active, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           price_paise = EXCLUDED.price_paise,
           stock = EXCLUDED.stock,
           image_url = EXCLUDED.image_url,
           role = EXCLUDED.role,
           active = TRUE,
           sort_order = EXCLUDED.sort_order`,
        [
          flower.name,
          flower.slug,
          flower.price,
          flower.stock,
          flower.image,
          flower.role,
          flower.sort,
        ],
      );
    }

    for (const wrap of wraps) {
      await client.query(
        `INSERT INTO wraps (name, slug, front_image, back_image, bg_from, bg_to, accent, active, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, $8)
         ON CONFLICT (slug) DO UPDATE SET
           name = EXCLUDED.name,
           front_image = EXCLUDED.front_image,
           back_image = EXCLUDED.back_image,
           bg_from = EXCLUDED.bg_from,
           bg_to = EXCLUDED.bg_to,
           accent = EXCLUDED.accent,
           active = TRUE,
           sort_order = EXCLUDED.sort_order`,
        [
          wrap.name,
          wrap.slug,
          wrap.front,
          wrap.back,
          wrap.bgFrom,
          wrap.bgTo,
          wrap.accent,
          wrap.sort,
        ],
      );
    }

    await client.query("COMMIT");
    console.log("Database reset to demo seed data.");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

reset().catch((error) => {
  console.error(error);
  process.exit(1);
});
