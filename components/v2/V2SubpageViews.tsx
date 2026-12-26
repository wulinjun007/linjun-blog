"use client";

import Link from "next/link";
import "./localized-pages.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { ABOUT_CONTENT, CURATED_SUBTABS, GITHUB_URL, SITE_CONFIG, pick, publicFile } from "@/lib/site-config";
import type { ArticleMeta, ModelGroup, ProjectItem } from "@/lib/content";
import { usePreferences } from "@/components/SitePreferences";
import { AnimatedAvatar } from "@/components/AnimatedAvatar";
import { V2Reveal, V2SegmentedControl, type SegmentedOption } from "./V2Primitives";

/* ============================================================
   About (/about) — 简介 · 擅长解决的问题 · 精选经历 · 联系入口
   ============================================================ */

export function AboutPageClient() {
  const { locale, t } = usePreferences();
  const sigRef = useRef<HTMLSpanElement>(null);
  const [sigDrawn, setSigDrawn] = useState(false);

  useEffect(() => {
    const el = sigRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setSigDrawn(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSigDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const strengths = ABOUT_CONTENT.strengths.map((item) => ({
    title: pick(locale, item.title),
    desc: pick(locale, item.desc),
  }));

  const timeline = ABOUT_CONTENT.timeline.map((item) => ({
    org: pick(locale, item.org),
    role: pick(locale, item.role),
    details: pick(locale, item.details),
  }));

  return (
    <main id="top" className="v2-main">
      {/* 1. 一段简介 */}
      <section className="v2-about-intro" aria-label={t(`关于 ${SITE_CONFIG.author}`, `About ${SITE_CONFIG.author}`)}>
        <svg
          className="v2-about-intro__grid"
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 1440 640"
          preserveAspectRatio="none"
        >
          <path
            vectorEffect="non-scaling-stroke"
            d="M0 1H1440 M0 78H410 M410 126H1120 M1120 64H1440 M0 212H220 M220 278H720 M720 230H1440 M0 390H580 M580 430H1280 M1280 358H1440 M0 548H920 M920 574H1440 M80 0V212 M220 0V640 M410 0V278 M580 126V640 M720 0V430 M920 230V640 M1120 0V430 M1280 0V640"
          />
        </svg>

        <div className="v2-section-inner v2-about-intro__layout">
          <header className="v2-about-intro__identity">
            <div className="v2-about-intro__avatar-slot">
              <AnimatedAvatar className="v2-about-intro__avatar" />
              {SITE_CONFIG.animatedAvatar && <span className="v2-about-intro__avatar-hint" aria-hidden="true">
                <span className="v2-about-intro__avatar-hint-idle">
                  {t("鼠标悬浮查看下班的我", "Hover to see me off duty")}
                </span>
                <span className="v2-about-intro__avatar-hint-touch">
                  {t("轻点查看下班的我", "Tap to see me off duty")}
                </span>
                <span className="v2-about-intro__avatar-hint-active">
                  {t("本人已下班", "Clocked out!")}
                </span>
              </span>}
            </div>
            <div>
              <h1 className="v2-about-intro__title">
                {t(`你好，我是 ${SITE_CONFIG.author}`, `Hi, I’m ${SITE_CONFIG.author}`)}
              </h1>
              <p className="v2-about-intro__role">{pick(locale, ABOUT_CONTENT.role)}</p>
            </div>
            <div className="v2-about-intro__actions">
              <Link href="/projects" className="v2-btn v2-btn--main v2-btn--capsule">
                {t("查看作品", "See my work")}
              </Link>
              <a href="#contact" className="v2-btn v2-btn--ghost v2-btn--capsule">
                {t("联系我", "Contact")}
              </a>
            </div>
          </header>

          <div className="v2-about-intro__letter">
            <div className="v2-about-intro__copy">
              {ABOUT_CONTENT.intro.map((paragraph, i) => (
                <p key={i}>{pick(locale, paragraph)}</p>
              ))}
            </div>
            <div className="v2-about-intro__signoff">
              <p>{pick(locale, ABOUT_CONTENT.signoff)}</p>
              <span
                ref={sigRef}
                className="v2-about-signature"
                data-drawn={sigDrawn ? "true" : "false"}
                aria-label={SITE_CONFIG.author}
                role="img"
              >
                <svg viewBox="0 0 340 80" fill="none" aria-hidden="true">
                  <text x="6" y="52" fill="currentColor" fontSize={Math.min(54, 340 / Math.max(1, Array.from(SITE_CONFIG.author).length))} fontStyle="italic" fontFamily="Georgia, serif">
                    {SITE_CONFIG.author}
                  </text>
                  <path className="v2-about-signature__stroke" pathLength={1} d="M5 70Q84 59 201 68T319 66" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 擅长解决的问题 */}
      <section className="v2-section v2-about-strengths" aria-labelledby="v2-strengths-title">
        <div className="v2-section-inner">
          <V2Reveal>
            <h2 id="v2-strengths-title" className="v2-section-title">
              {t("擅长解决的问题", "Problems I like solving")}
            </h2>
          </V2Reveal>
          <div className="v2-about-strengths__grid">
            {strengths.map((item, idx) => (
              <V2Reveal key={item.title} delay={idx * 70}>
                <article className="v2-about-strength-card">
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              </V2Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. 精选经历 */}
      <section className="v2-section v2-resume" aria-labelledby="experience">
        <div className="v2-section-inner">
          <V2Reveal>
            <div className="v2-resume__head">
              <h2 id="experience">{t("精选经历", "Selected experience")}</h2>
              <a href="#contact" className="v2-resume__cta">
                <span>{t("查看联系方式", "Get in touch")}</span>
                <span aria-hidden="true">↓</span>
              </a>
            </div>
          </V2Reveal>
          {timeline.map((item) => (
            <V2Reveal key={item.org}>
              <article className="v2-position">
                <header>
                  <h3>{item.org}</h3>
                  <span className="v2-position__role">{item.role}</span>
                </header>
                <p>{item.details}</p>
              </article>
            </V2Reveal>
          ))}
        </div>
      </section>

      {/* 4. 联系入口 */}
      <section id="contact" className="v2-section v2-about-contact" aria-labelledby="v2-contact-title">
        <div className="v2-section-inner">
          <V2Reveal>
            <div className="v2-about-contact__box">
              <div className="v2-about-contact__copy">
                <h2 id="v2-contact-title">{t("聊聊想法、反馈或合作", "Get in touch")}</h2>
                <p>{pick(locale, ABOUT_CONTENT.contactCopy)}</p>
              </div>
              <div className="v2-about-contact__links">
                <a href={`mailto:${SITE_CONFIG.email}`} className="v2-about-contact__item">
                  <span>Email</span>
                  <span className="v2-about-contact__val">{SITE_CONFIG.email} ↗</span>
                </a>
                {GITHUB_URL && (
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v2-about-contact__item"
                  >
                    <span>GitHub</span>
                    <span className="v2-about-contact__val">GitHub ↗</span>
                  </a>
                )}
                <a
                  href={publicFile("/rss.xml")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="v2-about-contact__item"
                >
                  <span>RSS</span>
                  <span className="v2-about-contact__val">{SITE_CONFIG.url.replace(/^https?:\/\//, "")}/rss.xml ↗</span>
                </a>
              </div>
            </div>
          </V2Reveal>
        </div>
      </section>
    </main>
  );
}

/* ============================================================
   Bookmarks (/curated) — 推荐外部文章 + 原文链接 + 为什么值得读/适合谁 + 模型推荐收口
   ============================================================ */

type CuratedData = { articles: readonly ArticleMeta[] };

export function V2CuratedView({ articles: original, english }: CuratedData & { english?: CuratedData }) {
  const { locale, t } = usePreferences();
  const articles = locale === "en" && english ? english.articles : original;
  const [activeTab, setActiveTab] = useState<string>("all");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("tab");
    if (param && CURATED_SUBTABS.some((tab) => tab.id === param)) {
      setActiveTab(param);
    }
  }, []);

  const selectTab = (id: string) => {
    setActiveTab(id);
    try {
      const url = new URL(window.location.href);
      if (id === "all") url.searchParams.delete("tab");
      else url.searchParams.set("tab", id);
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    } catch {
      // Ignore history errors.
    }
  };

  const tabOptions = useMemo<SegmentedOption<string>[]>(
    () =>
      CURATED_SUBTABS.map((tab) => {
        const count =
          tab.id === "all"
            ? articles.length
            : articles.filter((a) => a.subtab === tab.id).length;
        return {
          value: tab.id,
          label: (
            <>
              <span>{t(tab.label, tab.labelEn)}</span>
              <span className="v2-segmented__count">{count}</span>
            </>
          ),
        };
      }),
    [articles, t],
  );

  const currentTab = CURATED_SUBTABS.find((tab) => tab.id === activeTab) || CURATED_SUBTABS[0];
  const filtered =
    activeTab === "all" ? articles : articles.filter((a) => a.subtab === activeTab);

  return (
    <main className="v2-main v2-subpage" lang={locale === "en" ? "en" : "zh-CN"}>
      <div className="v2-section-inner">
        <header className="v2-subpage-header">
          <h1 className="v2-section-title">
            {t("收藏，", "Bookmarks, ")}<span>{t("只留真正值得读的外部长文", "external reads worth your time")}</span>
          </h1>
          <p className="v2-subpage-lead">
            {activeTab === "all"
              ? t(
                  "不堆链接。每篇都附上原文入口，并用一句话写清「为什么值得读」和「适合谁」。",
                  "No bare link dumps. Every entry includes the original source plus why it’s worth reading and who it helps.",
                )
              : t(currentTab.desc, currentTab.descEn)}
          </p>

          <V2SegmentedControl
            key={locale}
            options={tabOptions}
            value={activeTab}
            onChange={selectTab}
            ariaLabel={t("按主题筛选收藏", "Filter bookmarks by topic")}
            className="v2-pill-tabs-control"
          />
        </header>

        <div className="v2-bookmarks-list">
          {filtered.map((a, idx) => (
            <V2Reveal key={a.slug} delay={idx * 55}>
              <article className="v2-bookmark-card">
                <div className="v2-bookmark-card__head">
                  <h2 className="v2-bookmark-card__title">
                    {a.sourceUrl ? (
                      <a href={a.sourceUrl} target="_blank" rel="noopener noreferrer">
                        <span>{a.title}</span>
                        <span className="v2-bookmark-card__ext" aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <Link href={a.href}>{a.title}</Link>
                    )}
                  </h2>
                  {a.sourceName && <span className="v2-bookmark-card__source">{a.sourceName}</span>}
                </div>

                <dl className="v2-bookmark-card__notes">
                  <div className="v2-bookmark-card__row">
                    <dt>{t("为什么值得读", "Why read")}</dt>
                    <dd>{a.whyRead || a.description}</dd>
                  </div>
                  {a.forWho && (
                    <div className="v2-bookmark-card__row">
                      <dt>{t("适合谁", "Who it’s for")}</dt>
                      <dd>{a.forWho}</dd>
                    </div>
                  )}
                </dl>

                <div className="v2-bookmark-card__actions">
                  {a.sourceUrl && (
                    <a
                      href={a.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v2-bookmark-card__link v2-bookmark-card__link--primary"
                    >
                      <span>{t("阅读原文", "Original article")}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <Link href={a.href} className="v2-bookmark-card__link">
                    <span>{t("读我的精读笔记", "Read my notes")}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            </V2Reveal>
          ))}
        </div>

        {/* 模型推荐收进收藏延伸区，不再占用顶栏常驻位 */}
        <V2Reveal>
          <section className="v2-bookmark-shelf" aria-label={t("延伸收藏", "More from bookmarks")}>
            <Link href="/models" className="v2-bookmark-shelf__card">
              <div className="v2-bookmark-shelf__copy">
                <h2>{t("大模型实战选型清单", "Field Guide to AI Models")}</h2>
                <p>
                  {t(
                    "不看跑分榜单，按代码会审、中文长任务与检索核验三类场景整理的真实分工笔记，收在收藏页作为随时查阅的工具清单。",
                    "Hands-on notes on dividing work across models for code review, long-form Chinese work, and search verification—kept here as a reference sheet.",
                  )}
                </p>
              </div>
              <span className="v2-bookmark-shelf__go">
                <span>{t("查看清单", "Open guide")}</span>
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          </section>
        </V2Reveal>
      </div>
    </main>
  );
}

/* ============================================================
   Models (/models) — Nested under Bookmarks
   ============================================================ */

type ModelsData = { groups: readonly ModelGroup[] };

export function V2ModelsView({ groups: original, english }: ModelsData & { english?: ModelsData }) {
  const { locale, t } = usePreferences();
  const groups = locale === "en" && english ? english.groups : original;
  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };

  return (
    <main className="v2-main v2-subpage" lang={locale === "en" ? "en" : "zh-CN"}>
      <div className="v2-section-inner">
        <header className="v2-subpage-header">
          <Link href="/curated" className="v2-back-link">
            ← {t("返回收藏", "Back to bookmarks")}
          </Link>
          <h1 className="v2-section-title">
            {t("模型笔记，", "Model notes ")}<span>{t("按任务分工", "by division of labor")}</span>
          </h1>
          <p className="v2-subpage-lead">
            {t(
              "同一个任务交给不同的模型，记下哪种分工最有帮助。下面是真实项目里沉淀的几条笔记。",
              "Give different models the same kind of task and note which division of labor helps most. Below are notes from real projects.",
            )}
          </p>
        </header>

        {groups.map((group) => (
          <section key={group.num} className="v2-chapter">
            <V2Reveal>
              <div className="v2-chapter__head">
                <span className="v2-chapter__num">{group.num}</span>
                <h2>{group.title}</h2>
                <span className="v2-chapter__count">{group.models.length} {t("条笔记", "notes")}</span>
              </div>
            </V2Reveal>
            <div className="v2-card-grid-2">
              {group.models.map((m, idx) => (
                <V2Reveal key={m.name} delay={idx * 75}>
                  <article className="v2-surface-card" onMouseMove={handleMove}>
                    <div className="v2-surface-card__meta">
                      <span className="v2-surface-card__badge v2-surface-card__badge--accent">
                        {m.badge}
                      </span>
                    </div>
                    <h3>{m.name}</h3>
                    <p>{m.summary}</p>
                    <div className="v2-surface-card__tags">
                      {m.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <div className="v2-surface-card__verdict">
                      <span className="v2-surface-card__verdict-label">{t("实战结论", "Verdict")}</span>
                      <span>{m.verdict}</span>
                    </div>
                  </article>
                </V2Reveal>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

/* ============================================================
   Work (/projects) — 设计案例 / 独立产品 / 交互实验，每卡只答三问
   ============================================================ */

type ProjectsData = { projects: readonly ProjectItem[] };

const WORK_CATEGORIES = ["all", "case", "product", "experiment"] as const;

export function V2ProjectsView({ projects: original, english }: ProjectsData & { english?: ProjectsData }) {
  const { locale, t } = usePreferences();
  const projects = locale === "en" && english ? english.projects : original;
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("tab");
    if (param && WORK_CATEGORIES.includes(param as (typeof WORK_CATEGORIES)[number])) {
      setFilter(param);
    }
  }, []);

  const selectFilter = (next: string) => {
    setFilter(next);
    try {
      const url = new URL(window.location.href);
      if (next === "all") url.searchParams.delete("tab");
      else url.searchParams.set("tab", next);
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    } catch {
      // Ignore history errors.
    }
  };

  const filterOptions = useMemo<SegmentedOption<string>[]>(() => {
    const defs = [
      ["all", t("全部", "All")],
      ["case", t("设计案例", "Design cases")],
      ["product", t("独立产品", "Indie products")],
      ["experiment", t("交互实验", "Experiments")],
    ] as const;
    return defs.map(([key, label]) => ({
      value: key,
      label: (
        <>
          <span>{label}</span>
          <span className="v2-segmented__count">
            {key === "all" ? projects.length : projects.filter((p) => p.category === key).length}
          </span>
        </>
      ),
    }));
  }, [projects, t]);

  const visible =
    filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <main className="v2-main v2-subpage" lang={locale === "en" ? "en" : "zh-CN"}>
      <div className="v2-section-inner">
        <header className="v2-subpage-header">
          <h1 className="v2-section-title">
            {t("作品，", "Work, ")}<span>{t("设计判断与代码落地", "design judgment & shipped tools")}</span>
          </h1>
          <p className="v2-subpage-lead">
            {t(
              "分为设计案例、独立产品与交互实验三类。每张卡片只回答三件事：解决什么、我做了什么、去哪体验。",
              "Grouped into design cases, indie products, and interactive experiments. Each card answers three things: the problem, what I built, and where to try it.",
            )}
          </p>

          <V2SegmentedControl
            key={locale}
            options={filterOptions}
            value={filter}
            onChange={selectFilter}
            ariaLabel={t("按类型筛选作品", "Filter work by category")}
            className="v2-pill-tabs-control"
          />
        </header>

        <div className="v2-card-grid-2">
          {visible.map((p) => (
            <article key={p.id} className="v2-work-showcase-card">
              <div className="v2-work-showcase-card__head">
                <span className="v2-work-showcase-card__cat">{p.categoryLabel}</span>
                <h2>{p.name}</h2>
              </div>

              <dl className="v2-work-showcase-card__qa">
                <div className="v2-work-showcase-card__row">
                  <dt>{t("解决什么", "Problem")}</dt>
                  <dd>{p.problem || p.tagline}</dd>
                </div>
                <div className="v2-work-showcase-card__row">
                  <dt>{t("我做了什么", "What I did")}</dt>
                  <dd>{p.solution || p.desc}</dd>
                </div>
              </dl>

              <div className="v2-work-showcase-card__foot">
                <span className="v2-work-showcase-card__where">{t("去哪体验", "Try it")}</span>
                <div className="v2-work-showcase-card__links">
                  {p.repoUrl && (
                    <a
                      href={p.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="v2-work-showcase-card__repo"
                    >
                      <span>GitHub</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  {p.url && (
                    p.external ? (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="v2-work-showcase-card__cta"
                      >
                        <span>{p.cta}</span>
                        <span aria-hidden="true">↗</span>
                      </a>
                    ) : (
                      <Link href={p.url} className="v2-work-showcase-card__cta">
                        <span>{p.cta}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    )
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
