import { neon } from "@neondatabase/serverless";

const DEFAULT_NEON_URL =
  "postgresql://neondb_owner:npg_U0KjF2VBbwkx@ep-sweet-firefly-amlhupby-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const DATABASE_URL =
  (import.meta.env.VITE_DATABASE_URL as string | undefined)?.trim() ||
  DEFAULT_NEON_URL;

export function isDatabaseConfigured(): boolean {
  return Boolean(DATABASE_URL && DATABASE_URL.trim().length > 0);
}

let cachedClient: ReturnType<typeof neon> | null = null;

/**
 * Returns a Neon Serverless SQL client configured for browser HTTPS queries.
 */
export function getSql() {
  if (!DATABASE_URL) {
    throw new Error(
      "VITE_DATABASE_URL is not configured. Please add your Neon PostgreSQL connection string to frontend/.env."
    );
  }

  if (!cachedClient) {
    cachedClient = neon(DATABASE_URL, {
      disableWarningInBrowsers: true,
    });
  }

  return cachedClient;
}
