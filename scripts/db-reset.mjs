import dns from "node:dns/promises";
import pg from "pg";
import { defaultSettings, flowers, wraps } from "./seed-data.mjs";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error("DATABASE_URL is missing. Add it to .env.local.");
  process.exit(1);
}

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const url = new URL(connectionString);
const host = url.hostname;
const resolved = await dns.resolve4(host).catch(() => []);
const pool = new pg.Pool({
  host: resolved[0] ?? host,
  port: Number(url.port || 5432),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.replace(/^\//, "") || "neondb",
  ssl: { servername: host, rejectUnauthorized: false },
  max: 1,
});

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
