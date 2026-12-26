import { WORK_CATEGORIES } from "./site-config";
import fs from "node:fs";
import path from "node:path";
import sanitize from "sanitize-html";
import { marked, Renderer } from "marked";
import { parsePublication } from "./publication";

export type ContentLocale = "zh" | "en";
export type ArticleSection = "blog" | "curated";

export interface TocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

export interface ArticleMeta {
  slug: string;
  section: ArticleSection;
  sectionLabel: string;
  href: string;
  title: string;
  description: string;
  published: string;
  month: string;
  shortDate: string;
  kicker: string;
  coverTitle: string;
  tone: "sage" | "ink" | "mint" | "slate" | "sand";
  readTime: string;
  isNew: boolean;
  access: "free" | "pro";
  tags: string[];
  subtab?: string;
  subtabLabel?: string;
  sourceUrl?: string;
  sourceName?: string;
  whyRead?: string;
  forWho?: string;
}

export interface RenderedArticle extends ArticleMeta {
  html: string;
  toc: TocItem[];
  isTruncatedForPaywall: boolean;
}

export interface ModelItem {
  name: string;
  badge: string;
  summary: string;
  tags: string[];
  verdict: string;
}

export interface ModelGroup {
  num: string;
  title: string;
  models: ModelItem[];
}

export interface ProjectItem {
  id: string;
  category: "case" | "product" | "experiment" | "web" | "skill" | "tool";
  categoryLabel: string;
  status: string;
  name: string;
  tagline: string;
  desc: string;
  problem?: string;
  solution?: string;
  stack: string[];
  url?: string;
  repoUrl?: string;
  external?: boolean;
  cmd?: string;
  cta: string;
}

const CONTENT_ROOT = path.join(process.cwd(), "content");
// Production content has one lifetime per build. Development reads changes immediately.
export function cacheInProduction<T>(load: () => T): () => T {
  if (process.env.NODE_ENV !== "production") return load;
  let value: T | undefined;
  return () => (value ??= load());
}


function localized<T>(load: (locale: ContentLocale) => T) {
  const zh = cacheInProduction(() => load("zh"));
  const en = cacheInProduction(() => load("en"));
  return (locale: ContentLocale = "zh") => locale === "en" ? en() : zh();
}

function formatMonthAndDay(isoDate: string, locale: ContentLocale): { month: string; shortDate: string } {
  const parts = isoDate.split("-");
  if (parts.length === 3) {
    const [y, m, d] = parts;
    return {
      month: locale === "en"
        ? new Date(Date.UTC(+y, +m - 1)).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
        : `${y} · ${parseInt(m, 10)} 月`,
      shortDate: `${m}-${d}`,
    };
  }
  return { month: isoDate, shortDate: isoDate };
}

function slugifyHeading(text: string, used: Set<string>): string {
  const base = text
    .trim()
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\w\u4e00-\u9fa5\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-") || "section";

  let candidate = base;
  let counter = 2;
  while (used.has(candidate)) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }
  used.add(candidate);
  return candidate;
}

function parseMeta(
  section: ArticleSection,
  slug: string,
  data: Record<string, unknown>,
  locale: ContentLocale,
): ArticleMeta {
  const published = String(data.published || "2026-12-01");
  const { month, shortDate } = formatMonthAndDay(published, locale);
  const title = String(data.title || slug);
  return {
    slug,
    section,
    sectionLabel: locale === "en"
      ? (section === "blog" ? "Blog" : "Reading")
      : (section === "blog" ? "博客" : "精选收录"),
    href: `/${section}/${slug}`,
    title,
    description: String(data.description || ""),
    published,
    month,
    shortDate,
    kicker: String(data.kicker || (section === "blog" ? "BLOG" : "CURATED")),
    coverTitle: String(data.coverTitle || title),
    tone: (data.tone as ArticleMeta["tone"]) || "sage",
    readTime: String(data.readTime || (locale === "en" ? "8 min read" : "8 分钟")),
    isNew: Boolean(data.isNew),
    access: data.access === "pro" ? "pro" : "free",
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    subtab: data.subtab ? String(data.subtab) : undefined,
    subtabLabel: data.subtabLabel ? String(data.subtabLabel) : undefined,
    sourceUrl: data.sourceUrl ? String(data.sourceUrl) : undefined,
    sourceName: data.sourceName ? String(data.sourceName) : undefined,
    whyRead: data.whyRead ? String(data.whyRead) : undefined,
    forWho: data.forWho ? String(data.forWho) : undefined,
  };
}

function readSection(section: ArticleSection, locale: ContentLocale) {
  const dir = path.join(CONTENT_ROOT, section);
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((file) => file.endsWith(".md")).map((file) => {
    const slug = path.basename(file, ".md");
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    const original = parsePublication(raw);
    const translation = path.join(CONTENT_ROOT, "en", section, file);
    const entry = locale === "en" && fs.existsSync(translation)
      ? parsePublication(fs.readFileSync(translation, "utf8"))
      : original;
    if (entry.restricted !== original.restricted) {
      throw new Error(`Translation access mismatch: ${section}/${file}`);
    }
    const data = {
      ...entry.data,
      published: original.data.published,
      subtab: original.data.subtab,
      sourceUrl: entry.data.sourceUrl ?? original.data.sourceUrl,
      sourceName: entry.data.sourceName ?? original.data.sourceName,
    };
    return { meta: parseMeta(section, slug, data, locale), content: entry.content, restricted: entry.restricted };
  });
}

const getCatalog = localized((locale) => {
  const entries = [...readSection("blog", locale), ...readSection("curated", locale)]
    .sort((a, b) => b.meta.published.localeCompare(a.meta.published));
  const all = entries.map(({ meta }) => meta);
  return {
    all,
    blog: all.filter((item) => item.section === "blog"),
    curated: all.filter((item) => item.section === "curated"),
    byHref: new Map(entries.map((entry) => [entry.meta.href, entry])),
  };
});

export function listArticles(section?: ArticleSection, locale: ContentLocale = "zh"): readonly ArticleMeta[] {
  return getCatalog(locale)[section ?? "all"];
}

export function getArticleMeta(section: ArticleSection, slug: string) {
  return getCatalog().byHref.get(`/${section}/${slug}`)?.meta;
}

export function getArticleBySlug(
  section: ArticleSection,
  slug: string,
  locale: ContentLocale = "zh",
): RenderedArticle | null {
  const entry = getCatalog(locale).byHref.get(`/${section}/${slug}`);
  if (!entry) return null;
  const { meta, content, restricted } = entry;

  const toc: TocItem[] = [];
  const usedIds = new Set<string>();
  const renderer = new Renderer();

  renderer.heading = ({ tokens, depth }) => {
    const renderedText = renderer.parser.parseInline(tokens);
    const plainText = renderedText.replace(/<[^>]+>/g, "").trim();
    const id = slugifyHeading(plainText, usedIds);
    if (depth === 2 || depth === 3) {
      toc.push({ id, title: plainText, level: depth });
    }
    return `<h${depth} id="${id}">${renderedText}</h${depth}>\n`;
  };

  const output = marked.parse(content, {
    renderer,
    gfm: true,
    breaks: false,
    async: false,
  });
  const html = sanitize(output, {
    allowedTags: [...sanitize.defaults.allowedTags, "img"],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "title", "width", "height"],
      ...Object.fromEntries(["h2", "h3", "h4", "h5", "h6"].map((tag) => [tag, ["id"]])),
      code: ["class"],
      ol: ["start"],
      th: ["align"],
      td: ["align"],
    },
    allowedSchemes: ["https", "http", "mailto"],
    allowProtocolRelative: false,
    exclusiveFilter: ({ tag, attribs }) =>
      tag === "img" && !/^\/images\//.test(attribs.src ?? ""),
  });

  return {
    ...meta,
    html,
    toc,
    isTruncatedForPaywall: restricted,
  };
}

export const getModelGroups = localized((locale) => {
  const filePath = path.join(CONTENT_ROOT, locale === "en" ? "en" : "", "models.json");
  if (locale === "en" && !fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(path.join(CONTENT_ROOT, "models.json"), "utf8")) as ModelGroup[];
  }
  return JSON.parse(fs.readFileSync(filePath, "utf8")) as ModelGroup[];
});

export const getProjects = localized((locale) => {
  const filePath = path.join(CONTENT_ROOT, locale === "en" ? "en" : "", "projects.json");
  const file = locale === "en" && !fs.existsSync(filePath) ? path.join(CONTENT_ROOT, "projects.json") : filePath;
  const projects = JSON.parse(fs.readFileSync(file, "utf8")) as ProjectItem[];
  for (const { url, repoUrl } of projects) {
    if (url && !/^\/(?![/\\])/.test(url) && !/^https:\/\//.test(url)) {
      throw new Error("Project URL must be local or HTTPS");
    }
    if (repoUrl && !/^https:\/\//.test(repoUrl)) {
      throw new Error("Project repoUrl must be HTTPS");
    }
  }
  return projects;
});

/** Use the same projects for the navigation and the portfolio. Only send menu fields. */
function workMenu(locale: ContentLocale) {
  const projects = getProjects(locale);
  return WORK_CATEGORIES.map((group) => {
    const href = `/projects?tab=${group.id}`;
    const items = projects.filter((p) => p.category === group.id).slice(0, 4).map((p) => {
      const target = p.url || p.repoUrl || href;
      return { label: p.name, desc: p.tagline, href: target, external: target.startsWith("https://") };
    });
    return { heading: group[locale], href, items };
  });
}

export function getWorkMenus() {
  return { zh: workMenu("zh"), en: workMenu("en") };
}

export type WorkMenus = ReturnType<typeof getWorkMenus>;
