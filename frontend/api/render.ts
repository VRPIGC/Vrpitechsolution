import { neon } from "@neondatabase/serverless";

const DEFAULT_NEON_URL =
  "postgresql://neondb_owner:npg_U0KjF2VBbwkx@ep-sweet-firefly-amlhupby-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function replaceMetaTag(
  html: string,
  attr: "name" | "property",
  key: string,
  content: string
): string {
  const safe = escapeHtml(content);
  const regex = new RegExp(
    `<meta\\s+${attr}=["']${key}["'][^>]*content=["'][^"']*["'][^>]*\\/?>`,
    "i"
  );
  const replacement = `<meta ${attr}="${key}" content="${safe}" />`;
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace("</head>", `  ${replacement}\n  </head>`);
}

export default async function handler(req: any, res: any) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "vrpitechsolutions.com";
  const proto = req.headers["x-forwarded-proto"] || "https";
  const rawPath =
    typeof req.query?.path === "string"
      ? req.query.path
      : (req.url || "/").split("?")[0];
  const routePath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
  const normalizedPath =
    routePath === "/" ? "/" : routePath.replace(/\/+$/, "") || "/";

  let html = "";
  try {
    const indexRes = await fetch(`${proto}://${host}/index.html`);
    html = await indexRes.text();
  } catch {
    res.status(500).send("Failed to load application shell.");
    return;
  }

  try {
    const dbUrl =
      process.env.DATABASE_URL ||
      process.env.VITE_DATABASE_URL ||
      DEFAULT_NEON_URL;
    const sql = neon(dbUrl);

    let metaTitle = "";
    let metaDescription = "";
    let metaKeywords = "";
    let robots = "";
    let ogImage = "";

    const blogMatch = normalizedPath.match(/^\/blog\/([^/]+)$/i);
    if (blogMatch) {
      const slug = decodeURIComponent(blogMatch[1]);
      const rows = (await sql.query(
        `SELECT title, summary, tags, image, content FROM blogs WHERE LOWER(id) = LOWER($1) LIMIT 1`,
        [slug]
      )) as Record<string, any>[];

      if (rows.length > 0) {
        const post = rows[0];
        const seo = post.content?.seo || {};
        metaTitle = seo.metaTitle || `${post.title} | VRPI TECH SOLUTIONS`;
        metaDescription = seo.metaDescription || post.summary || "";
        metaKeywords =
          seo.metaKeywords ||
          (Array.isArray(post.tags) ? post.tags.join(", ") : "");
        ogImage = post.image || "";
      }
    } else {
      const rows = (await sql.query(
        `SELECT meta_title, meta_description, meta_keywords, og_image, robots FROM site_seo WHERE LOWER(route_path) = LOWER($1) LIMIT 1`,
        [normalizedPath]
      )) as Record<string, any>[];

      if (rows.length > 0) {
        const row = rows[0];
        metaTitle = row.meta_title || "";
        metaDescription = row.meta_description || "";
        metaKeywords = row.meta_keywords || "";
        ogImage = row.og_image || "";
        robots = row.robots || "";
      }
    }

    if (metaTitle) {
      const formattedTitle = metaTitle.includes("VRPI")
        ? metaTitle
        : `${metaTitle} | VRPI TECH SOLUTIONS`;
      html = html.replace(
        /<title>[^<]*<\/title>/i,
        `<title>${escapeHtml(formattedTitle)}</title>`
      );
      html = replaceMetaTag(html, "name", "title", formattedTitle);
      html = replaceMetaTag(html, "property", "og:title", formattedTitle);
      html = replaceMetaTag(html, "property", "twitter:title", formattedTitle);
    }

    if (metaDescription) {
      html = replaceMetaTag(html, "name", "description", metaDescription);
      html = replaceMetaTag(html, "property", "og:description", metaDescription);
      html = replaceMetaTag(html, "property", "twitter:description", metaDescription);
    }

    if (metaKeywords) {
      html = replaceMetaTag(html, "name", "keywords", metaKeywords);
    }

    if (robots) {
      html = replaceMetaTag(html, "name", "robots", robots);
    }

    if (ogImage) {
      const absoluteOg = ogImage.startsWith("http")
        ? ogImage
        : `${proto}://${host}${ogImage.startsWith("/") ? "" : "/"}${ogImage}`;
      html = replaceMetaTag(html, "property", "og:image", absoluteOg);
      html = replaceMetaTag(html, "property", "twitter:image", absoluteOg);
    }
  } catch {
    // Graceful fallback to static index.html if DB query fails or times out
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=60");
  res.status(200).send(html);
}

