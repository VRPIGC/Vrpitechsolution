import { getSql, isDatabaseConfigured } from "@/lib/db";

export interface CustomMetaTag {
  name: string;
  content: string;
}

export interface PageSeoConfig {
  pageKey: string;
  pageLabel: string;
  routePath: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  ogImage: string;
  robots?: string;
  canonicalUrl?: string;
  customTags?: CustomMetaTag[];
  updatedAt?: string;
}

export const DEFAULT_PAGE_SEO: PageSeoConfig[] = [
  {
    pageKey: "home",
    pageLabel: "Home Page",
    routePath: "/",
    metaTitle: "VRPI TECH SOLUTIONS — Engineering the Digital Future",
    metaDescription:
      "We turn complexity into working software. Full-stack digital engineering partner building intelligent digital products, scalable software platforms, and cloud infrastructure.",
    metaKeywords:
      "Digital Engineering, Enterprise Software, AI & Automation, Cloud Infrastructure, VRPI Tech Solutions",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "index, follow",
    canonicalUrl: "https://vrpitechsolutions.com/",
    customTags: [],
  },
  {
    pageKey: "services",
    pageLabel: "Services Page",
    routePath: "/services",
    metaTitle: "Services & Architectural Practices | VRPI TECH SOLUTIONS",
    metaDescription:
      "Explore VRPI six core engineering disciplines: Mobile applications, Enterprise web platforms, BPO operations, DOOH smart media, and edge systems.",
    metaKeywords:
      "Mobile App Engineering, Enterprise Web Platforms, BPO Operations, DOOH Smart Media, Cloud Architecture",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "index, follow",
    canonicalUrl: "https://vrpitechsolutions.com/services",
    customTags: [],
  },
  {
    pageKey: "blog",
    pageLabel: "Engineering Blog",
    routePath: "/blog",
    metaTitle: "Engineering Blog & Technical Research | VRPI TECH SOLUTIONS",
    metaDescription:
      "Peer-reviewed architectural briefs, distributed systems post-mortems, and engineering benchmarks authored directly by VRPI principal engineers.",
    metaKeywords:
      "Engineering Blog, Distributed Systems, AI Architecture, Post-Quantum Security, Cloud Benchmarks",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "index, follow",
    canonicalUrl: "https://vrpitechsolutions.com/blog",
    customTags: [],
  },
  {
    pageKey: "about",
    pageLabel: "About Us",
    routePath: "/about",
    metaTitle: "About Us & Engineering Leadership | VRPI TECH SOLUTIONS",
    metaDescription:
      "Learn about VRPI Tech Solutions, our principal engineering fellows, ISO/IEC certified governance, global campuses, and culture of technical rigor.",
    metaKeywords:
      "VRPI Leadership, Engineering Governance, Hyderabad Tech Campus, Enterprise Software Partner",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "index, follow",
    canonicalUrl: "https://vrpitechsolutions.com/about",
    customTags: [],
  },
  {
    pageKey: "contact",
    pageLabel: "Contact Us",
    routePath: "/contact",
    metaTitle: "Contact Enterprise Architecture Team | VRPI TECH SOLUTIONS",
    metaDescription:
      "Schedule a technical brief with VRPI Principal Systems Architects. Guaranteed SLA response within 2 business hours under mutual NDA.",
    metaKeywords:
      "Contact VRPI, Technical Consultation, Enterprise Architecture Briefing, Software Inquiry",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "index, follow",
    canonicalUrl: "https://vrpitechsolutions.com/contact",
    customTags: [],
  },
  {
    pageKey: "thank-you",
    pageLabel: "Thank You Page",
    routePath: "/thank-you",
    metaTitle: "Thank You — Architecture Briefing Received | VRPI TECH SOLUTIONS",
    metaDescription:
      "Your enterprise inquiry has been registered. A Principal Architect will respond within 2 business hours.",
    metaKeywords: "VRPI Inquiry Confirmation, Architecture Briefing",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "noindex, follow",
    canonicalUrl: "https://vrpitechsolutions.com/thank-you",
    customTags: [],
  },
  {
    pageKey: "privacy",
    pageLabel: "Privacy Policy",
    routePath: "/privacy",
    metaTitle: "Privacy Policy — Enterprise Data Protection | VRPI TECH SOLUTIONS",
    metaDescription:
      "Learn how VRPI Tech Solutions safeguards corporate confidentiality, technical briefs, and personal data under global compliance frameworks.",
    metaKeywords: "Privacy Policy, Data Protection, GDPR, DPDP Act, Enterprise NDA",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "index, follow",
    canonicalUrl: "https://vrpitechsolutions.com/privacy",
    customTags: [],
  },
  {
    pageKey: "terms",
    pageLabel: "Terms & Conditions",
    routePath: "/terms",
    metaTitle: "Terms & Conditions — Master Services Agreement | VRPI TECH SOLUTIONS",
    metaDescription:
      "Review VRPI Tech Solutions Master Services Agreement, software engineering standards, IP ownership, and operational SLA commitments.",
    metaKeywords: "Terms and Conditions, Master Services Agreement, IP Ownership, SLA",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "index, follow",
    canonicalUrl: "https://vrpitechsolutions.com/terms",
    customTags: [],
  },
  {
    pageKey: "404",
    pageLabel: "404 Not Found Page",
    routePath: "/404",
    metaTitle: "404 — Architectural Route Not Found | VRPI TECH SOLUTIONS",
    metaDescription:
      "The requested route does not exist in the VRPI Tech Solutions system registry.",
    metaKeywords: "404, Page Not Found, VRPI Tech Solutions",
    ogImage: "https://vrpitechsolutions.com/og-image.png",
    robots: "noindex, nofollow",
    canonicalUrl: "https://vrpitechsolutions.com/404",
    customTags: [],
  },
];

let seoCache: Map<string, PageSeoConfig> = new Map(
  DEFAULT_PAGE_SEO.map((item) => [item.routePath, item])
);
let seoInitPromise: Promise<void> | null = null;
export const SEO_UPDATED_EVENT = "vrpi-seo-updated";

function mapRowToSeo(row: Record<string, any>): PageSeoConfig {
  return {
    pageKey: String(row.page_key),
    pageLabel: String(row.page_label),
    routePath: String(row.route_path),
    metaTitle: String(row.meta_title),
    metaDescription: String(row.meta_description),
    metaKeywords: String(row.meta_keywords || ""),
    ogImage: String(row.og_image || "https://vrpitechsolutions.com/og-image.png"),
    robots: row.robots ? String(row.robots) : "index, follow",
    canonicalUrl: row.canonical_url ? String(row.canonical_url) : "",
    customTags: Array.isArray(row.custom_tags) ? row.custom_tags : [],
    updatedAt: row.updated_at ? String(row.updated_at) : undefined,
  };
}

export async function ensureSeoTableAndSeed(): Promise<void> {
  if (!isDatabaseConfigured()) return;

  if (!seoInitPromise) {
    seoInitPromise = (async () => {
      const sql = getSql();

      await sql.query(`
        CREATE TABLE IF NOT EXISTS site_seo (
          page_key TEXT PRIMARY KEY,
          page_label TEXT NOT NULL,
          route_path TEXT NOT NULL,
          meta_title TEXT NOT NULL,
          meta_description TEXT NOT NULL,
          meta_keywords TEXT NOT NULL DEFAULT '',
          og_image TEXT NOT NULL DEFAULT 'https://vrpitechsolutions.com/og-image.png',
          robots TEXT NOT NULL DEFAULT 'index, follow',
          canonical_url TEXT NOT NULL DEFAULT '',
          custom_tags JSONB NOT NULL DEFAULT '[]'::jsonb,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `);

      // Safe schema evolution for existing site_seo tables
      await sql.query(`ALTER TABLE site_seo ADD COLUMN IF NOT EXISTS robots TEXT NOT NULL DEFAULT 'index, follow'`);
      await sql.query(`ALTER TABLE site_seo ADD COLUMN IF NOT EXISTS canonical_url TEXT NOT NULL DEFAULT ''`);
      await sql.query(`ALTER TABLE site_seo ADD COLUMN IF NOT EXISTS custom_tags JSONB NOT NULL DEFAULT '[]'::jsonb`);

      for (const item of DEFAULT_PAGE_SEO) {
        await sql.query(
          `
          INSERT INTO site_seo (
            page_key, page_label, route_path, meta_title,
            meta_description, meta_keywords, og_image,
            robots, canonical_url, custom_tags
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb)
          ON CONFLICT (page_key) DO NOTHING
          `,
          [
            item.pageKey,
            item.pageLabel,
            item.routePath,
            item.metaTitle,
            item.metaDescription,
            item.metaKeywords,
            item.ogImage,
            item.robots || "index, follow",
            item.canonicalUrl || "",
            JSON.stringify(item.customTags || []),
          ]
        );
      }
    })().catch((err) => {
      seoInitPromise = null;
      throw err;
    });
  }

  return seoInitPromise;
}

export async function fetchAllPageSeo(): Promise<PageSeoConfig[]> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_PAGE_SEO;
  }

  await ensureSeoTableAndSeed();
  const sql = getSql();
  const rows = (await sql.query(
    `SELECT * FROM site_seo ORDER BY CASE page_key
      WHEN 'home' THEN 1
      WHEN 'services' THEN 2
      WHEN 'blog' THEN 3
      WHEN 'about' THEN 4
      WHEN 'contact' THEN 5
      WHEN 'thank-you' THEN 6
      WHEN 'privacy' THEN 7
      WHEN 'terms' THEN 8
      WHEN '404' THEN 9
      ELSE 99 END, page_label ASC`
  )) as Record<string, any>[];

  const mapped = rows.map(mapRowToSeo);
  seoCache = new Map(mapped.map((item) => [item.routePath, item]));
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SEO_UPDATED_EVENT));
  }
  return mapped;
}

export async function upsertPageSeo(config: PageSeoConfig): Promise<PageSeoConfig> {
  await ensureSeoTableAndSeed();
  const sql = getSql();

  const normalizedPath = config.routePath.startsWith("/")
    ? config.routePath
    : `/${config.routePath}`;

  const cleanTags = (config.customTags || [])
    .map((t) => ({ name: t.name.trim(), content: t.content.trim() }))
    .filter((t) => t.name && t.content);

  const rows = (await sql.query(
    `
    INSERT INTO site_seo (
      page_key, page_label, route_path, meta_title,
      meta_description, meta_keywords, og_image,
      robots, canonical_url, custom_tags, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb, NOW())
    ON CONFLICT (page_key) DO UPDATE SET
      page_label = EXCLUDED.page_label,
      route_path = EXCLUDED.route_path,
      meta_title = EXCLUDED.meta_title,
      meta_description = EXCLUDED.meta_description,
      meta_keywords = EXCLUDED.meta_keywords,
      og_image = EXCLUDED.og_image,
      robots = EXCLUDED.robots,
      canonical_url = EXCLUDED.canonical_url,
      custom_tags = EXCLUDED.custom_tags,
      updated_at = NOW()
    RETURNING *
    `,
    [
      config.pageKey,
      config.pageLabel,
      normalizedPath,
      config.metaTitle,
      config.metaDescription,
      config.metaKeywords,
      config.ogImage || "https://vrpitechsolutions.com/og-image.png",
      config.robots || "index, follow",
      config.canonicalUrl || "",
      JSON.stringify(cleanTags),
    ]
  )) as Record<string, any>[];

  const saved = mapRowToSeo(rows[0]);
  seoCache.set(saved.routePath, saved);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SEO_UPDATED_EVENT));
  }
  return saved;
}

export async function deletePageSeo(pageKey: string): Promise<void> {
  await ensureSeoTableAndSeed();
  const sql = getSql();
  await sql.query(`DELETE FROM site_seo WHERE page_key = $1`, [pageKey]);
  await fetchAllPageSeo();
}

export function getCachedSeoForPath(pathname: string): PageSeoConfig | undefined {
  const normalized = pathname === "" ? "/" : pathname.replace(/\/+$/, "") || "/";
  return seoCache.get(normalized);
}
