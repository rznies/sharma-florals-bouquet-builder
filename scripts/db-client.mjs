import { Resolver } from "node:dns/promises";
import pg from "pg";

export async function createDbPool(connectionString) {
  if (!connectionString) {
    throw new Error("DATABASE_URL is missing. Add it to .env.local.");
  }

  const url = new URL(connectionString);
  const host = url.hostname;
  const resolver = new Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);
  const resolved = await resolver.resolve4(host).catch(() => []);

  return new pg.Pool({
    host: resolved[0] ?? host,
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, "") || "neondb",
    ssl: { servername: host, rejectUnauthorized: true },
    max: 1,
  });
}
