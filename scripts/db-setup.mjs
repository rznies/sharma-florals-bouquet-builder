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

async function setup() {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    await client.query(`
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        shop_name TEXT NOT NULL,
        arranging_fee_paise INTEGER NOT NULL CHECK (arranging_fee_paise >= 0),
        min_stems INTEGER NOT NULL CHECK (min_stems >= 1),
        max_stems INTEGER NOT NULL CHECK (max_stems >= 1),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        CHECK (min_stems <= max_stems)
      );

      CREATE TABLE IF NOT EXISTS flowers (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        price_paise INTEGER NOT NULL CHECK (price_paise >= 0),
        stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
        image_url TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('focal', 'filler', 'greenery')),
        active BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS wraps (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        front_image TEXT NOT NULL,
        back_image TEXT NOT NULL,
        bg_from TEXT NOT NULL,
        bg_to TEXT NOT NULL,
        accent TEXT NOT NULL,
        active BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS requests (
        id SERIAL PRIMARY KEY,
        customer_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        card_message TEXT NOT NULL DEFAULT '',
        wrap_id INTEGER REFERENCES wraps(id) ON DELETE SET NULL,
        wrap_name TEXT NOT NULL,
        wrap_slug TEXT NOT NULL,
        stems JSONB NOT NULL,
        subtotal_paise INTEGER NOT NULL,
        fee_paise INTEGER NOT NULL,
        total_paise INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS requests_created_at_idx ON requests (created_at DESC);
      CREATE INDEX IF NOT EXISTS requests_status_idx ON requests (status);
    `);

    await client.query(
      `INSERT INTO settings (id, shop_name, arranging_fee_paise, min_stems, max_stems)
       VALUES (1, $1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING`,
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
         ON CONFLICT (slug) DO NOTHING`,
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
         ON CONFLICT (slug) DO NOTHING`,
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

    const counts = await client.query(
      `SELECT
        (SELECT COUNT(*) FROM flowers)::int AS flowers,
        (SELECT COUNT(*) FROM wraps)::int AS wraps,
        (SELECT COUNT(*) FROM settings)::int AS settings`,
    );
    console.log("Database ready:", counts.rows[0]);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

setup().catch((error) => {
  console.error(error);
  process.exit(1);
});
