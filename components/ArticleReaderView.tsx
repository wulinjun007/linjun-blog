"use client";

import "./reader.css";
import Link from "next/link";
import "./v2/localized-pages.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePreferences } from "@/components/SitePreferences";
import { AnimatedAvatar } from "@/components/AnimatedAvatar";
import { SITE_CONFIG } from "@/lib/site-config";
import { articleIllustrationSrc, hasArticleIllustration } from "@/components/v2/V2Primitives";
import type { ArticleMeta, RenderedArticle } from "@/lib/content";

type FontChoice = "sans" | "serif";
type SizeChoice = "sm" | "md" | "lg";

function savePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Reading controls still work when the browser disallows persistence.
  }
}

type ReaderData = {
  article: RenderedArticle;
  siblings: readonly Pick<ArticleMeta, "title" | "href" | "slug">[];
};

export function ArticleReaderView(props: ReaderData & { english?: ReaderData }) {
  const { locale, t } = usePreferences();
  const { article, siblings } = locale === "en" && props.english ? props.english : props;
  const previousArticle = useRef(article);
  const [font, setFont] = useState<FontChoice>("sans");
  const [size, setSize] = useState<SizeChoice>("md");
  // A stable HTML prop preserves the heading elements and text selection on scroll.
  const markup = useMemo(() => ({ __html: article.html }), [article.html]);
  const [activeHeading, setActiveHeading] = useState<string>(article.toc[0]?.id || "");

  useEffect(() => {
    try {
      const savedFont = localStorage.getItem("blog_reader_font");
      const savedSize = localStorage.getItem("blog_reader_size");
      if (savedFont === "sans" || savedFont === "serif") setFont(savedFont);
      if (savedSize === "sm" || savedSize === "md" || savedSize === "lg") setSize(savedSize);
    } catch {
      // Keep defaults in a storage-restricted browsing context.
    }
  }, []);

  const updateFont = (next: FontChoice) => {
    setFont(next);
    savePreference("blog_reader_font", next);
  };

  const updateSize = (next: SizeChoice) => {
    setSize(next);
    savePreference("blog_reader_size", next);
  };

  // Translate the fragment when a linked heading has a different ID in the other language.
  useEffect(() => {
    const previous = previousArticle.current;
    previousArticle.current = article;
    if (previous === article || previous.href !== article.href || !window.location.hash) return;
    const index = previous.toc.findIndex(({ id }) => `#${encodeURIComponent(id)}` === window.location.hash);
    if (index < 0 || previous.toc.length !== article.toc.length) return;
    const heading = article.toc[index];
    if (previous.toc[index].level === heading.level) {
      window.history.replaceState(window.history.state, "", `#${encodeURIComponent(heading.id)}`);
    }
  }, [article]);

  useEffect(() => {
    const ids = article.toc.map(({ id }) => id);
    if (!ids.length) return;

    const desktop = window.matchMedia("(min-width: 66.01rem)");
    let offsets: number[] = [];
    let maxScroll = 0;
    const onScroll = () => {
      const cursor = maxScroll > 0 && window.scrollY >= maxScroll - 1 ? Infinity : window.scrollY + 145;
      let i = offsets.length - 1;
      while (i > 0 && offsets[i] > cursor) i--;
      setActiveHeading(ids[i]);
    };
    // Skip hidden mobile TOCs and keep layout reads out of the scroll handler.
    const measure = () => {
      if (!desktop.matches) return;
      maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      offsets = ids.map((id) => {
        const el = document.getElementById(id);
        return el ? el.getBoundingClientRect().top + window.scrollY : Infinity;
      });
      onScroll();
    };
    const observer = new ResizeObserver(measure);
    const sync = () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
      if (!desktop.matches) return;
      measure();
      observer.observe(document.body);
      window.addEventListener("scroll", onScroll, { passive: true });
    };
    sync();
    desktop.addEventListener("change", sync);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      desktop.removeEventListener("change", sync);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", onScroll);
    };
  }, [article.toc]);

  const parentHref = article.section === "blog" ? "/blog" : "/curated";
  const currentIdx = siblings.findIndex((item) => item.slug === article.slug);
  const prevArticle = currentIdx > 0 ? siblings[currentIdx - 1] : null;
  const nextArticle =
    currentIdx >= 0 && currentIdx < siblings.length - 1 ? siblings[currentIdx + 1] : null;

  return (
    <div className="reader-layout" lang={locale === "en" ? "en" : "zh-CN"}>
      <aside className="reader-sidebar" aria-label={t("同栏目文章", "More in this section")}>
        <div className="reader-sidebar-title">{article.sectionLabel}</div>
        <nav className="reader-sidebar-list">
          {siblings.map((item) => (
            <Link
              key={item.slug}
              href={item.href}
              className={item.slug === article.slug ? "is-active" : undefined}
            >
              {item.title}
            </Link>
          ))}
        </nav>
      </aside>

      <article className="reader-article">
        <nav className="breadcrumb" aria-label={t("面包屑导航", "Breadcrumb")}>
          <Link href="/">{t("首页", "Home")}</Link>
          <span>›</span>
          <Link href={parentHref}>{article.sectionLabel}</Link>
          {article.subtabLabel && (
            <>
              <span>›</span>
              <Link href={`/curated?tab=${encodeURIComponent(article.subtab || "all")}`}>
                {article.subtabLabel}
              </Link>
            </>
          )}
          <span>›</span>
          <span>{article.title}</span>
        </nav>

        <header className="article-header">
          <div className="item-meta">
            <span className="badge badge-neutral">
              {article.subtabLabel || article.sectionLabel}
            </span>
            {article.isNew && <span className="badge badge-new">{t("新上线", "New")}</span>}
          </div>
          <h1>{article.title}</h1>
          <p className="article-lead">{article.description}</p>

          <div className="article-meta-bar">
            <div className="article-byline">
              <AnimatedAvatar className="byline-avatar" />
              <span>{SITE_CONFIG.author}</span>
              <span>·</span>
              <time dateTime={article.published}>{article.published}</time>
              <span>·</span>
              <span>{t(`约 ${article.readTime}`, article.readTime)}</span>
            </div>

            {/* 阅读体验控件：字号 + 衬线 / 非衬线切换 */}
            <div className="reader-controls" aria-label={t("阅读排版设置", "Reading preferences")}>
              <div className="control-group" role="group" aria-label={t("字体切换", "Typeface")}>
                <button
                  type="button"
                  aria-pressed={font === "sans"}
                  onClick={() => updateFont("sans")}
                >
                  {t("非衬线", "Sans serif")}
                </button>
                <button
                  type="button"
                  aria-pressed={font === "serif"}
                  onClick={() => updateFont("serif")}
                >
                  {t("衬线", "Serif")}
                </button>
              </div>
              <div className="control-group" role="group" aria-label={t("字号调整", "Text size")}>
                {(
                  [
                    ["sm", t("小", "S")],
                    ["md", t("中", "M")],
                    ["lg", t("大", "L")],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={size === key}
                    onClick={() => updateSize(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        {/* Ink illustration banner for the four original posts, right below the meta info. */}
        {hasArticleIllustration(article.slug) && (
          <figure className="article-illustration">
            <img
              src={articleIllustrationSrc(article.slug)}
              alt=""
              decoding="async"
              draggable={false}
            />
          </figure>
        )}

        <div
          className="article-prose"
          data-font={font}
          data-size={size}
          dangerouslySetInnerHTML={markup}
        />

        {article.isTruncatedForPaywall && SITE_CONFIG.enablePro && (
          <div className="paywall-box">
            <span className="badge badge-new">{t("服务端内容保护已生效", "Protected content")}</span>
            <h3>{t("剩余章节为会员专享内容", "The remaining sections are for members")}</h3>
            <p>
              {t(
                "未授权请求已在服务端拦截，付费内容不会下发到前端源码中。后续接入登录与支付后即可解锁完整全文。",
                "The server keeps the full article private. Members will be able to read it once sign-in and payments are available.",
              )}
            </p>
          </div>
        )}

        <nav className="reader-pager" aria-label={t("上下篇阅读导航", "Article navigation")}>
          <div className="reader-pager-grid">
            {prevArticle ? (
              <Link href={prevArticle.href} className="reader-pager-card">
                <span className="reader-pager-label">{t("← 上一篇", "← Previous")}</span>
                <span className="reader-pager-title">{prevArticle.title}</span>
              </Link>
            ) : (
              <Link href={parentHref} className="reader-pager-card reader-pager-card--muted">
                <span className="reader-pager-label">{t("← 返回列表", "← Back to list")}</span>
                <span className="reader-pager-title">
                  {t(`查看全部${article.sectionLabel}`, article.section === "blog" ? "Browse all posts" : "Browse all curated reads")}
                </span>
              </Link>
            )}

            {nextArticle ? (
              <Link href={nextArticle.href} className="reader-pager-card reader-pager-card--next">
                <span className="reader-pager-label">{t("下一篇 →", "Next →")}</span>
                <span className="reader-pager-title">{nextArticle.title}</span>
              </Link>
            ) : (
              <Link href={parentHref} className="reader-pager-card reader-pager-card--next reader-pager-card--muted">
                <span className="reader-pager-label">{t("全部文章 →", "All articles →")}</span>
                <span className="reader-pager-title">{t(`返回${article.sectionLabel}目录`, `Back to ${article.sectionLabel}`)}</span>
              </Link>
            )}
          </div>
        </nav>
      </article>

      <aside className="reader-toc" aria-label={t("本页目录", "On this page")}>
        <div className="reader-toc-title">{t("本页目录", "On this page")}</div>
        <ul className="reader-toc-list">
          {article.toc.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className={`${item.level === 3 ? "level-3 " : ""}${
                  activeHeading === item.id ? "is-active" : ""
                }`.trim()}
              >
                {item.title}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
