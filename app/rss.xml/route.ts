import { listArticles } from "@/lib/content";
import { SITE_CONFIG, SITE_COPY } from "@/lib/site-config";

function escapeXml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export const dynamic = "force-static";

export function GET() {
  const base = SITE_CONFIG.url;
  const articles = listArticles();

  const itemsXml = articles
    .map(
      (a) => `    <item>
      <title>${escapeXml(a.title)}</title>
      <link>${escapeXml(base + a.href)}</link>
      <guid>${escapeXml(base + a.href)}</guid>
      <pubDate>${new Date(`${a.published}T10:00:00+08:00`).toUTCString()}</pubDate>
      <description>${escapeXml(a.description)}</description>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_CONFIG.name)} · ${escapeXml(SITE_COPY.zh.tagline)}</title>
    <link>${base}/</link>
    <description>${escapeXml(SITE_COPY.zh.description)}</description>
    <language>zh-CN</language>
    <atom:link href="${base}/rss.xml" rel="self" type="application/rss+xml" />
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
