import { neon } from "@neondatabase/serverless";

const DEFAULT_NEON_URL =
  "postgresql://neondb_owner:npg_U0KjF2VBbwkx@ep-sweet-firefly-amlhupby-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const STATIC_ROUTES = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/services", changefreq: "weekly", priority: "0.9" },
  { path: "/about", changefreq: "monthly", priority: "0.85" },
  { path: "/blog", changefreq: "daily", priority: "0.9" },
  { path: "/contact", changefreq: "monthly", priority: "0.9" },
  { path: "/privacy", changefreq: "yearly", priority: "0.5" },
  { path: "/terms", changefreq: "yearly", priority: "0.5" },
];

export default async function handler(req: any, res: any) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "vrpitechsolutions.com";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const origin = `${proto}://${host}`;
  const today = new Date().toISOString().split("T")[0];

  const urls: Array<{ loc: string; lastmod: string; changefreq: string; priority: string }> =
    STATIC_ROUTES.map((r) => ({
      loc: `${origin}${r.path}`,
      lastmod: today,
      changefreq: r.changefreq,
      priority: r.priority,
    }));

  try {
    const dbUrl =
      process.env.DATABASE_URL ||
      process.env.VITE_DATABASE_URL ||
      DEFAULT_NEON_URL;
    const sql = neon(dbUrl);

    const blogRows = (await sql.query(
      `SELECT id, updated_at FROM blogs ORDER BY created_at DESC`
    )) as Array<{ id: string; updated_at?: string }>;

    for (const row of blogRows) {
      const lastmod = row.updated_at
        ? new Date(row.updated_at).toISOString().split("T")[0]
        : today;
      urls.push({
        loc: `${origin}/blog/${encodeURIComponent(row.id)}`,
        lastmod,
        changefreq: "monthly",
        priority: "0.8",
      });
    }
  } catch {
    // Fallback to static routes if DB query fails
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  res.status(200).send(xml);
}

