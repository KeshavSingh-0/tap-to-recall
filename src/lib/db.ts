import { createClient } from "@libsql/client";

/**
 * Turso (libSQL) holds the contacts table and its vector index. Locally,
 * with no env vars set, this falls back to a SQLite file at local.db
 * (gitignored) so `npm run dev` works with zero setup.
 *
 * In production set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN (see README).
 */
export const db = createClient(
  process.env.TURSO_DATABASE_URL
    ? {
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
      }
    : { url: "file:local.db" }
);

const EMBEDDING_DIMENSIONS = 1536; // text-embedding-3-small

let schemaReady: Promise<void> | null = null;

export function ensureSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = db
      .execute(
        `CREATE TABLE IF NOT EXISTS contacts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          anchor TEXT,
          timestamp TEXT NOT NULL,
          embedding F32_BLOB(${EMBEDDING_DIMENSIONS})
        )`
      )
      .then(() =>
        db.execute(
          `CREATE INDEX IF NOT EXISTS contacts_embedding_idx
             ON contacts(libsql_vector_idx(embedding))`
        )
      )
      .then(() => undefined);
  }
  return schemaReady;
}
