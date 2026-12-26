import { type ContentLocale, cacheInProduction, getModelGroups, getProjects, listArticles } from "./content";
import { buildIndex, type SearchEntry } from "./search";

// Only include fields already available in public pages, never article bodies.
export function publicSearchEntries(locale: ContentLocale = "zh"): SearchEntry[] {
  return [
    ...listArticles(undefined, locale).map((a) => ({
      title: a.title,
      sub: a.description,
      badge: a.subtabLabel || a.sectionLabel,
      href: a.href,
      keywords: `${a.kicker} ${a.tags.join(" ")} ${a.slug}`,
    })),
    ...getModelGroups(locale).flatMap((g) =>
      g.models.map((m) => ({
        title: m.name,
        sub: m.summary,
        badge: locale === "en" ? "Models" : "模型推荐",
        href: "/models",
        keywords: `${m.badge} ${m.tags.join(" ")} ${m.verdict}`,
      })),
    ),
    ...getProjects(locale).map((p) => ({
      title: p.name,
      sub: p.desc,
      badge: locale === "en" ? "Projects" : "作品",
      href: p.url || "/projects",
      keywords: `${p.categoryLabel} ${p.tagline} ${p.stack.join(" ")}`,
    })),
  ];
}

export const getSearchIndex = cacheInProduction(() => buildIndex(publicSearchEntries()));
