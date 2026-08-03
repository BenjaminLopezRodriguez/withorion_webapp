import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { env } from "@/env";
import * as schema from "./schema";

/**
 * Cache the database connection in development. This avoids creating a new connection on every HMR
 * update.
 */
const globalForDb = globalThis as unknown as {
  conn: postgres.Sql | undefined;
};

/**
 * DATABASE_URL is optional in the MVP — the UI reads from src/lib/mock-data.ts.
 * `db` is null until a database is configured, so importing this module never
 * crashes a dev server that has no Postgres.
 */
const conn =
  globalForDb.conn ??
  (env.DATABASE_URL ? postgres(env.DATABASE_URL) : undefined);
if (env.NODE_ENV !== "production" && conn) globalForDb.conn = conn;

export const db = conn ? drizzle(conn, { schema }) : null;
