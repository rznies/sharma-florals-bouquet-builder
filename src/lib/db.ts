import { Resolver } from "node:dns/promises";
import { Pool, type QueryResultRow } from "pg";

type DbGlobal = typeof globalThis & {
  __floristPool?: Promise<Pool>;
};

async function createPool(): Promise<Pool> {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const url = new URL(connectionString);
  const host = url.hostname;
  const resolver = new Resolver();
  resolver.setServers(["8.8.8.8", "1.1.1.1"]);
  const resolved = await resolver.resolve4(host).catch(() => []);
  const connectHost = resolved[0] ?? host;

  return new Pool({
    host: connectHost,
    port: Number(url.port || 5432),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, "") || "neondb",
    ssl: { servername: host, rejectUnauthorized: true },
    max: 3,
    idleTimeoutMillis: 10_000,
    connectionTimeoutMillis: 10_000,
  });
}

export function getPool(): Promise<Pool> {
  const globalForDb = globalThis as DbGlobal;
  if (!globalForDb.__floristPool) {
    globalForDb.__floristPool = createPool();
  }
  return globalForDb.__floristPool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<T[]> {
  const pool = await getPool();
  const result = await pool.query<T>(text, values);
  return result.rows;
}

export async function withTransaction<T>(
  work: (client: {
    query: <R extends QueryResultRow = QueryResultRow>(
      text: string,
      values?: unknown[],
    ) => Promise<{ rows: R[] }>;
  }) => Promise<T>,
): Promise<T> {
  const pool = await getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await work({
      query: async <R extends QueryResultRow = QueryResultRow>(
        text: string,
        values: unknown[] = [],
      ) => {
        const queryResult = await client.query<R>(text, values);
        return { rows: queryResult.rows };
      },
    });
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
