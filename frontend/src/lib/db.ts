import { neon } from "@neondatabase/serverless";

const DATABASE_URL = import.meta.env.VITE_DATABASE_URL as string | undefined;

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

