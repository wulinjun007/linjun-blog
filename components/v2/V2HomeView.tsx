"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePreferences } from "@/components/SitePreferences";
import type { ArticleMeta, ModelGroup, ProjectItem } from "@/lib/content";
import {
  GITHUB_URL,
  FEATURED_SLUGS,
  HOME_HERO_WORDS,
  HOME_PRODUCT_CARDS,
  SITE_CONFIG,
  SITE_COPY,
  pick,
  publicFile,
} from "@/lib/site-config";
import { V2HeroCanvas } from "./V2HeroCanvas";
import { RollingNumber, V2ResourceShelf } from "./V2HomeVisuals";
import { V2PracticeThinking } from "./V2PracticeThinking";
import { V2PracticeWorks } from "./V2PracticeWorks";
import { V2Reveal } from "./V2Primitives";
import "./V2Practice.css";

const CONTACT_EMAIL = SITE_CONFIG.email;
const HERO_WORDS = HOME_HERO_WORDS;

function HeroKeyword({ locale }: { locale: "zh" | "en" }) {
  const button = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const advance = useCallback(() => {
    setIndex((current) => (current + 1) % HERO_WORDS.length);
  }, []);

  useEffect(() => {
    if (!button.current || hovered || keyboardFocus) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let timer: number | undefined;
    const schedule = () => {
      window.clearTimeout(timer);
      if (visible && !document.hidden && !motion.matches) {
        timer = window.setTimeout(advance, 2700);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(button.current);
    motion.addEventListener("change", schedule);
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
      motion.removeEventListener("change", schedule);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [advance, hovered, keyboardFocus, index]);

  const previous = (index + HERO_WORDS.length - 1) % HERO_WORDS.length;
  return (
    <button
      type="button"
      ref={button}
      className="v2-hero__keyword"
      aria-label={locale === "zh" ? `切换关键词，当前为${HERO_WORDS[index][locale]}` : `Next keyword, currently ${HERO_WORDS[index][locale]}`}
      onClick={advance}
      onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setKeyboardFocus(event.currentTarget.matches(":focus-visible"))}
      onBlur={() => setKeyboardFocus(false)}
    >
      {HERO_WORDS.map(({ zh, en, material }, i) => {
        const word = locale === "zh" ? zh : en;
        return (
          <span
            key={word}
            aria-hidden={i !== index}
            data-position={i === index ? "current" : i === previous ? "out" : "next"}
            data-material={material}
            data-word={word}
          >
            {word}
          </span>
        );
      })}
    </button>
  );
}

function featuredWorks(articles: readonly ArticleMeta[]) {
  const posts = articles.filter((article) => article.section === "blog");
  const rank = (slug: string) => {
    const index = FEATURED_SLUGS.indexOf(slug);
    return index < 0 ? FEATURED_SLUGS.length : index;
  };
  return posts.sort((a, b) => rank(a.slug) - rank(b.slug)).slice(0, 3).map((post, index) => ({
    index: String(index + 1).padStart(2, "0"),
    title: post.title,
    desc: post.description,
    tags: post.tags.slice(0, 3),
    year: post.published.slice(0, 4),
    href: post.href,
  }));
}

// One dashed path draws the curved rows of dots, with tighter spacing at the poles.
const GLOBE_ROWS = Array.from({ length: 71 }, (_, i) => {
  const angle = ((i - 35) * Math.PI) / 72;
  const x = 130 * Math.cos(angle);
  const y = 130 * Math.sin(angle);
  const bend = (x * x) / 180;
  return `M-${x.toFixed(2)} ${y.toFixed(2)}q${x.toFixed(2)} ${bend.toFixed(2)} ${(2 * x).toFixed(2)} 0`;
}).join("");

function ProductGlobe() {
  return (
    <svg className="v2-product-card__globe" viewBox="-200 -200 400 400" fill="none" stroke="currentColor" aria-hidden="true">
      <defs>
        <radialGradient id="product-ink" gradientUnits="userSpaceOnUse" cx="-46" cy="-65" r="210">
          <stop stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="0.8" stopColor="currentColor" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.46" />
        </radialGradient>
      </defs>
      <circle r="151" strokeDasharray="2 5" opacity="0.38" />
      <g transform="rotate(-24)">
        <path d="M0 -175V175" opacity="0.22" />
        <path
          className="v2-product-card__dots"
          d={GLOBE_ROWS}
          stroke="url(#product-ink)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="0.01 5"
        />
        <path d="M-126 -34A193 45 0 1 0 126 -34" />
        <g fill="currentColor" stroke="none">
          <circle cx="-170" cy="21" r="4" />
          <circle cx="184" cy="-13.5" r="3" />
          <circle cy="-151" r="3" />
        </g>
        <circle className="v2-product-card__signal" cx="-170" cy="21" r="9" />
      </g>
    </svg>
  );
}

function ProductIcon({ id, accent }: { id: string; accent: string }) {
  return (
    <span
      className="v2-product-card__icon-box"
      style={{ "--icon-accent": accent } as React.CSSProperties}
      aria-hidden="true"
    >
      {id === "blog" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M8 9h8M8 13h5" strokeLinecap="round" />
        </svg>
      )}
      {id === "projects" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="4" y="4" width="7" height="7" rx="1.5" />
          <rect x="13" y="4" width="7" height="7" rx="1.5" />
          <rect x="4" y="13" width="7" height="7" rx="1.5" />
          <circle cx="16.5" cy="16.5" r="3.5" />
        </svg>
      )}
      {id === "curated" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 4h14v17l-7-4-7 4V4Z" strokeLinejoin="round" />
        </svg>
      )}
      {id === "models" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" strokeLinejoin="round" />
          <path d="M12 12 20 7.5M12 12v9M12 12 4 7.5" />
        </svg>
      )}
      {id === "about" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5.5 19c1-3.2 3.5-5 6.5-5s5.5 1.8 6.5 5" strokeLinecap="round" />
        </svg>
      )}
      {id === "rss" && (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" strokeLinecap="round" />
          <circle cx="5" cy="19" r="1.8" fill="currentColor" stroke="none" />
        </svg>
      )}
    </span>
  );
}

interface HomeContent {
  articles: readonly ArticleMeta[];
  projects: readonly ProjectItem[];
  modelGroups: readonly ModelGroup[];
}

export function V2HomeView(props: HomeContent & { english?: HomeContent }) {
  const { locale, t } = usePreferences();
  const { articles, projects, modelGroups } = locale === "en" && props.english ? props.english : props;

  const featured = featuredWorks(articles);
  const postCount = articles.filter((a) => a.section === "blog").length;
  const totalModels = modelGroups.reduce((sum, g) => sum + g.models.length, 0);

  const handleCardPointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };

  return (
    <main id="top" className="v2-main">
      {/* 1. Hero Section */}
      <section className="v2-hero" aria-labelledby="v2-hero-title">
        <div className="v2-hero__content v2-section-inner">
          <h1 id="v2-hero-title" lang={locale} aria-label={t("用好奇心探索世界", "Explore the world with curiosity")}>
            <span>{t("用", "Explore the world")}</span>
            <span className="v2-hero__phrase">
              {locale === "en" && <span>with</span>}
              <HeroKeyword key={locale} locale={locale} />
            </span>
            {locale === "zh" && <span>探索世界</span>}
          </h1>
          <p className="v2-hero__description">{SITE_COPY[locale].tagline}</p>
          <div className="v2-hero__actions">
            <a href="#thinking" className="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule">
              <span>{t("开始探索", "Explore")}</span>
              <span className="v2-btn__arrow" aria-hidden="true">↓</span>
            </a>
            <Link href="/blog" className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule">
              <span>{t("阅读文章", "Read writing")}</span>
              <span className="v2-btn__arrow" aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <V2HeroCanvas />

        <a href="#thinking" className="v2-hero__scroll-cue" aria-label={t("向下滚动探索", "Scroll down to explore")}>
          <span className="v2-hero__scroll-line" aria-hidden="true" />
        </a>
      </section>

      {/* 2. #thinking — 4 Steps with Scroll-Drawn Isometric Hairlines & Numbered Thread */}
      <V2PracticeThinking />

      {/* 3. #works — Gallery Deck: 3 Illustrated Plates That Stack on Scroll */}
      {featured.length > 0 && <V2PracticeWorks works={featured} />}

      {/* 4. #products — Featured tool and five compact cards */}
      <section id="products" className="v2-section v2-section--spacious" aria-labelledby="v2-products-title">
        <div className="v2-section-inner">
          <V2Reveal>
            <h2 id="v2-products-title" className="v2-section-title">
              {t("从这里，", "Explore ")}<span>{t("逛逛这个网站", "the site")}</span>
            </h2>
          </V2Reveal>

          <div className="v2-product-grid">
            {HOME_PRODUCT_CARDS.map((card, idx) => {
              const featured = idx === 0;
              const arrow = <span className="v2-product-card__chev" aria-hidden="true">→</span>;
              return (
                <V2Reveal key={card.id} delay={(idx % 3) * 65}>
                  <Link
                    href={card.href}
                    className={`v2-product-card${featured ? " v2-product-card--featured" : ""}`}
                    onMouseMove={handleCardPointerMove}
                  >
                    <span className="v2-card-mark v2-card-mark--tr" aria-hidden="true" />
                    <span className="v2-card-mark v2-card-mark--bl" aria-hidden="true" />
                    {featured && <ProductGlobe />}
                    <div className="v2-product-card__heading">
                      <ProductIcon id={card.id} accent={card.accent} />
                      <h3>{pick(locale, card.name)}</h3>
                      {!featured && arrow}
                    </div>
                    <p>{pick(locale, card.desc)}</p>
                    {featured && (
                      <span className="v2-product-card__more">
                        {t("了解更多", "Learn more")}{arrow}
                      </span>
                    )}
                  </Link>
                </V2Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <V2ResourceShelf />

      {/* 7. 4-Column Rolling Metrics */}
      <section className="v2-statistics v2-statistics--audience" aria-label={t("站点内容数据", "Site statistics")}>
        <div className="v2-section-inner v2-statistics__grid v2-statistics__grid--audience">
          <div>
            <RollingNumber value={`${postCount}`} />
            <span>{t("原创文章", "Posts")}</span>
          </div>
          <div>
            <RollingNumber value={`${projects.length}`} />
            <span>{t("自研项目与工具", "Projects and tools")}</span>
          </div>
          <div>
            <RollingNumber value={`${totalModels}`} />
            <span>{t("模型笔记", "Model notes")}</span>
          </div>
          <div>
            <RollingNumber value={String(articles.length - postCount)} />
            <span>{t("阅读笔记", "Reading notes")}</span>
          </div>
        </div>
      </section>

      {/* 8. Share & Connect Section */}
      <section className="v2-section v2-share" aria-labelledby="v2-share-title">
        <V2Reveal className="v2-section-inner v2-share__panel">
          <span className="v2-card-mark v2-card-mark--tr" aria-hidden="true" />
          <span className="v2-card-mark v2-card-mark--bl" aria-hidden="true" />
          <svg
            className="v2-share__plane"
            width="200" height="46" viewBox="0 0 200 46"
            fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 36C25 42 54 35 52 22C50 11 34 18 40 29C46 40 67 39 82 27" strokeDasharray="2 5" strokeWidth="1.5" opacity=".55" />
            <path d="M84 17 119 4 108 39 99 25 84 17Z" fill="var(--v2-accent-soft)" strokeWidth="2" />
            <path d="M119 4 99 25 96 36 103 31" strokeWidth="2" />
          </svg>
          <h2 id="v2-share-title" className="v2-section-title">
            {t("聊聊那些", "Tell me ")}<span>{t("让你卡住的瞬间", "where you got stuck")}</span>
          </h2>
          <p>
            {t("我最想听的反馈还是「我刚才没找到」。", "“I couldn’t find it” is my favorite feedback. ")}
            <span>{t("如果这个网站也让你找了半天，欢迎告诉我。", "If you had to hunt for something here, let me know. ")}</span>
            {t("我保证不问你有没有仔细看。", "I promise I won’t ask if you looked hard enough.")}
          </p>
          <div className="v2-share__actions">
            <a href={`mailto:${CONTACT_EMAIL}`} className="v2-btn v2-btn--main v2-btn--lg v2-btn--capsule">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
                <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
                <path d="m3 6 9 7 9-7" />
              </svg>
              {t("写邮件告诉我", "Email me")}
            </a>
            {GITHUB_URL && (
              <a
                href={GITHUB_URL}
                className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule"
                target="_blank"
                rel="noopener noreferrer"
              >
                {t("GitHub 上找我", "Find me on GitHub")}
                <span className="v2-btn__arrow" aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          <div className="v2-share__meta">
            <span>{CONTACT_EMAIL}</span>
            <a href={publicFile("/rss.xml")} target="_blank" rel="noopener noreferrer">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" />
                <circle cx="5" cy="19" r="1.8" fill="currentColor" stroke="none" />
              </svg>
              {t("RSS 订阅", "RSS feed")}
            </a>
          </div>
        </V2Reveal>
      </section>

      {/* 9. Interactive Glowing Grid + 3 Engineering Metrics */}
      <section className="v2-statistics v2-statistics--grid" aria-label={t("工程质量指标", "Engineering metrics")}>
        <div
          className="v2-section-inner v2-statistics__grid v2-statistics__grid--glow"
          onMouseMove={handleCardPointerMove}
        >
          <div>
            <RollingNumber value="0" />
            <span>{t("第三方追踪与外部字体请求", "Third-party trackers or external font requests")}</span>
          </div>
          <div>
            <RollingNumber value="1" />
            <span>{t("RSS 订阅源", "RSS feed")}</span>
          </div>
          <div>
            <RollingNumber value="2" />
            <span>{t("中英文界面", "Interface languages")}</span>
          </div>
        </div>
      </section>
    </main>
  );
}
