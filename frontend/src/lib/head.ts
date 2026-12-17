/**
 * Dynamic Document Head & SEO Meta Tags Manager
 * Dynamically updates document.title, description, keywords, robots, custom meta tags,
 * and Open Graph tags per page, applying Neon PostgreSQL site_seo overrides automatically.
 */

import { useEffect } from "react";
import {
  type CustomMetaTag,
  getCachedSeoForPath,
  SEO_UPDATED_EVENT,
} from "@/lib/seoService";

export interface PageMetaOptions {
  title: string;
  description?: string;
  keywords?: string;
  robots?: string;
  ogImage?: string;
  canonical?: string;
  customTags?: CustomMetaTag[];
  skipSiteOverride?: boolean;
  exactTitle?: boolean;
}

export const DEFAULT_META: PageMetaOptions = {
  title: "VRPI TECH SOLUTIONS — Engineering the Digital Future",
  description:
    "We turn complexity into working software. Full-stack digital engineering partner building intelligent digital products, scalable software platforms, and cloud infrastructure.",
  ogImage: "https://vrpitechsolutions.com/og-image.png",
  canonical: "https://vrpitechsolutions.com/",
};

/**
 * Updates DOM head meta tags imperatively
 */
export function updatePageMetadata({
  title,
  description = DEFAULT_META.description,
  keywords,
  robots,
  ogImage = DEFAULT_META.ogImage,
  canonical = DEFAULT_META.canonical,
  customTags = [],
  exactTitle = false,
}: PageMetaOptions) {
  if (typeof document === "undefined") return;

  // 1. Update Title
  const formattedTitle =
    exactTitle || title.includes("VRPI")
      ? title
      : `${title} | VRPI TECH SOLUTIONS`;
  document.title = formattedTitle;

  // 2. Helper to set or create meta tag
  const setMeta = (attribute: "name" | "property", key: string, content: string) => {
    let tag = document.querySelector(`meta[${attribute}="${key}"]`);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attribute, key);
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", content);
  };

  // 3. Update Standard Meta Tags
  setMeta("name", "title", formattedTitle);
  if (description) {
    setMeta("name", "description", description);
  }
  if (keywords) {
    setMeta("name", "keywords", keywords);
  }
  if (robots) {
    setMeta("name", "robots", robots);
  }

  // 4. Update Open Graph
  setMeta("property", "og:title", formattedTitle);
  if (description) {
    setMeta("property", "og:description", description);
  }
  if (ogImage) {
    setMeta("property", "og:image", ogImage);
    setMeta("property", "og:image:secure_url", ogImage);
  }
  if (canonical) {
    setMeta("property", "og:url", canonical);

    // Canonical link tag
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", canonical);
  }

  // 5. Update Twitter
  setMeta("property", "twitter:title", formattedTitle);
  if (description) {
    setMeta("property", "twitter:description", description);
  }
  if (ogImage) {
    setMeta("property", "twitter:image", ogImage);
  }

  // 6. Apply custom meta tags managed from Editor Portal
  document
    .querySelectorAll('meta[data-vrpi-custom-meta="true"]')
    .forEach((el) => el.remove());

  for (const custom of customTags) {
    if (!custom.name?.trim() || !custom.content?.trim()) continue;
    const isProperty = custom.name.includes(":");
    const tag = document.createElement("meta");
    tag.setAttribute(isProperty ? "property" : "name", custom.name.trim());
    tag.setAttribute("content", custom.content.trim());
    tag.setAttribute("data-vrpi-custom-meta", "true");
    document.head.appendChild(tag);
  }
}

/**
 * React Hook for declaring page title and description
 */
export function usePageMetadata(options: PageMetaOptions) {
  useEffect(() => {
    const apply = () => {
      if (!options.skipSiteOverride && typeof window !== "undefined") {
        const override = getCachedSeoForPath(window.location.pathname);
        if (override) {
          updatePageMetadata({
            title: override.metaTitle || options.title,
            description: override.metaDescription || options.description,
            keywords: override.metaKeywords || options.keywords,
            robots: override.robots || options.robots,
            ogImage: override.ogImage || options.ogImage,
            canonical: override.canonicalUrl || options.canonical,
            customTags: override.customTags || options.customTags,
            exactTitle: Boolean(override.metaTitle),
          });
          return;
        }
      }
      updatePageMetadata(options);
    };

    apply();
    window.addEventListener(SEO_UPDATED_EVENT, apply);
    return () => window.removeEventListener(SEO_UPDATED_EVENT, apply);
  }, [
    options.title,
    options.description,
    options.keywords,
    options.robots,
    options.ogImage,
    options.canonical,
    options.skipSiteOverride,
  ]);
}
