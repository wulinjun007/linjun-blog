import type { MetadataRoute } from "next";
import { listArticles } from "@/lib/content";
import { SITE_CONFIG } from "@/lib/site-config";

// Written to sitemap.xml at build time for the static export.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${base}/curated`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/models`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/projects`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${base}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
  ];

  const articleRoutes: MetadataRoute.Sitemap = listArticles().map((article) => ({
    url: `${base}${article.href}`,
    lastModified: new Date(article.published),
    changeFrequency: "monthly",
    priority: article.section === "blog" ? 0.85 : 0.8,
  }));

  return [...staticRoutes, ...articleRoutes];
}
