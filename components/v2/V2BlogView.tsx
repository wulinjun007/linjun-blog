"use client";

import Link from "next/link";
import "./localized-pages.css";
import { useMemo, useState } from "react";
import { usePreferences } from "@/components/SitePreferences";
import type { ArticleMeta } from "@/lib/content";
import { V2ArticleArtwork, V2Reveal, V2SegmentedControl, hasArticleIllustration } from "./V2Primitives";

import { FEATURED_SLUGS as REPRESENTATIVE_SLUGS } from "@/lib/site-config";

const TONE_DOT: Record<ArticleMeta["tone"], string> = {
  ink: "#2338c9",
  sage: "#1f9d73",
  mint: "#0284c7",
  slate: "#6366f1",
  sand: "#d97706",
};

type BlogData = { allArticles: readonly ArticleMeta[] };

export function V2BlogView({ allArticles: original, english }: BlogData & { english?: BlogData }) {
  const { locale, t } = usePreferences();
  const allArticles = locale === "en" && english ? english.allArticles : original;
  const sortOptions = [
    { value: "curated" as const, label: t("精选顺序", "Curated"), title: t("按代表性排序", "Curated order") },
    { value: "desc" as const, label: t("最新", "Newest"), title: t("最新发布优先", "Newest first") },
    { value: "asc" as const, label: t("最早", "Oldest"), title: t("最早发布优先", "Oldest first") },
  ];
  const [sortOrder, setSortOrder] = useState<"curated" | "desc" | "asc">("curated");

  // Curated top 3 representative original articles (not strictly chronological)
  const featuredCards = useMemo(() => {
    const bySlug = new Map(allArticles.map((a) => [a.slug, a]));
    const picked: ArticleMeta[] = [];
    for (const slug of REPRESENTATIVE_SLUGS) {
      const hit = bySlug.get(slug);
      if (hit) picked.push(hit);
    }
    for (const a of allArticles) {
      if (picked.length >= 3) break;
      if (!picked.some((item) => item.slug === a.slug)) picked.push(a);
    }
    return picked.slice(0, 3);
  }, [allArticles]);

  const orderedArticles = useMemo(() => {
    if (sortOrder === "desc") return allArticles;
    if (sortOrder === "asc") return [...allArticles].reverse();
    const rank = new Map<string, number>(REPRESENTATIVE_SLUGS.map((slug, idx) => [slug, idx]));
    return [...allArticles].sort((a, b) => {
      const ra = rank.get(a.slug) ?? 99;
      const rb = rank.get(b.slug) ?? 99;
      if (ra !== rb) return ra - rb;
      return b.published.localeCompare(a.published);
    });
  }, [allArticles, sortOrder]);

  return (
    <main className="v2-main v2-subpage" lang={locale === "en" ? "en" : "zh-CN"}>
      <div className="v2-section-inner">
        <header className="v2-subpage-header">
          <h1 className="v2-section-title">
            {t("文章，", "Writing, ")}<span>{t("复盘、方法与调研笔记", "retrospectives, methods, and research notes")}</span>
          </h1>
          <p className="v2-subpage-lead">
            {t("按下 ⌘ K 或 Ctrl K，可以搜索标题、摘要和标签。", "Press ⌘ K or Ctrl K to search titles, summaries, and tags.")}
          </p>
        </header>

        {/* Top 3 Curated Representative Spotlight */}
        <section className="v2-blog-featured v2-blog-featured--trio" aria-label={t("精选代表作", "Representative articles")}>
          {featuredCards.map((a, idx) => {
            const isIllustrated = hasArticleIllustration(a.slug);
            return (
              <Link
                key={a.href}
                href={a.href}
                className={`v2-blog-featured__card v2-blog-featured__card--trio${isIllustrated ? " v2-blog-featured__card--ink" : ""}`}
                style={{ "--tone-dot": TONE_DOT[a.tone] || TONE_DOT.ink } as React.CSSProperties}
              >
                <span className="v2-blog-featured__art" aria-hidden="true">
                  <V2ArticleArtwork slug={a.slug} tone={a.tone} variant="featured" />
                  <span className="v2-blog-featured__scrim" />
                </span>

                <div className="v2-blog-featured__top">
                  <span className="v2-blog-featured__kicker">
                    <i className="v2-blog-featured__dot" aria-hidden="true" />
                    <span>{t("精选代表作", "Featured")}</span>
                  </span>
                  <span className="v2-blog-featured__idx">0{idx + 1}</span>
                </div>

                <div className="v2-blog-featured__body">
                  <h2>{a.title}</h2>
                  <p className="v2-blog-featured__desc">{a.description}</p>
                </div>

                <div className="v2-blog-featured__foot">
                  <span>{t(`约 ${a.readTime}`, a.readTime)}</span>
                  <span className="v2-blog-featured__arrow" aria-hidden="true">
                    {t("阅读全文 →", "Read →")}
                  </span>
                </div>
              </Link>
            );
          })}
        </section>

        {/* Complete Original Articles Directory */}
        <section className="v2-blog-directory" aria-labelledby="v2-blog-all-title">
          <V2Reveal>
            <div className="v2-blog-dir-head">
              <h2 id="v2-blog-all-title" className="v2-section-title">
                {t("全部文章", "All writing")}
              </h2>
              <div className="v2-blog-toolbar__right">
                <span className="v2-blog-count" aria-live="polite">
                  {orderedArticles.length} {t("篇", orderedArticles.length === 1 ? "article" : "articles")}
                </span>
                <V2SegmentedControl
                  key={locale}
                  options={sortOptions}
                  value={sortOrder}
                  onChange={setSortOrder}
                  ariaLabel={t("文章排序", "Sort articles")}
                  className="v2-blog-sort-control"
                />
              </div>
            </div>
          </V2Reveal>

          <div className="v2-blog-rows">
            {orderedArticles.map((a) => (
              <Link key={a.href} href={a.href} className="v2-blog-row">
                <div className="v2-blog-row__text">
                  <h3>
                    <span>{a.title}</span>
                    <span className="v2-blog-row__arrow" aria-hidden="true">→</span>
                  </h3>
                  <p>{a.description}</p>
                  <div className="v2-blog-row__meta">
                    <time dateTime={a.published}>{a.published}</time>
                    <span>·</span>
                    <span>{t(`约 ${a.readTime}`, a.readTime)}</span>
                    {a.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className="v2-blog-row__tag">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="v2-blog-row__cover" aria-hidden="true">
                  <V2ArticleArtwork slug={a.slug} tone={a.tone} variant="cover" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
