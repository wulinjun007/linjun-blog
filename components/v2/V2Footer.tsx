"use client";

import Link from "next/link";
import { useMemo } from "react";
import { FOOTER_GROUPS, GITHUB_URL, SITE_CONFIG, pick, publicFile } from "@/lib/site-config";
import { AnimatedAvatar } from "@/components/AnimatedAvatar";
import { usePreferences, type V2ThemeMode } from "@/components/SitePreferences";
import { V2SegmentedControl, type SegmentedOption } from "./V2Primitives";

export function V2Footer() {
  const { locale, v2Theme, setV2Theme, t } = usePreferences();

  const themeOptions = useMemo<SegmentedOption<V2ThemeMode>[]>(
    () => [
      {
        value: "system",
        ariaLabel: t("跟随系统", "System"),
        title: t("跟随系统", "System"),
        label: (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="4" width="18" height="12" rx="2" />
            <path d="M8 20h8M12 16v4" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        value: "light",
        ariaLabel: t("浅色模式", "Light"),
        title: t("浅色模式", "Light"),
        label: (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77" strokeLinecap="round" />
          </svg>
        ),
      },
      {
        value: "dark",
        ariaLabel: t("深色模式", "Dark"),
        title: t("深色模式", "Dark"),
        label: (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5Z" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ),
      },
    ],
    [t],
  );

  const handleWordmarkMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--wm-x", `${((e.clientX - rect.left) / rect.width) * 100}%`);
    e.currentTarget.style.setProperty("--wm-y", `${((e.clientY - rect.top) / rect.height) * 100}%`);
  };

  return (
    <footer className="v2-footer">
      <div className="v2-footer__content">
        <div className="v2-footer__main">
          <div className="v2-footer__brand">
            <div className="v2-footer__brand-copy">
              <Link href="/" className="v2-footer__logo" aria-label={`${SITE_CONFIG.name} ${t("首页", "home")}`}>
                <AnimatedAvatar className="v2-nav__logo-mark" linked />
                <span className="v2-footer__logo-text">{SITE_CONFIG.name}</span>
              </Link>
              <p>{t("用好奇心探索世界", "Explore the world with curiosity")}</p>
              <span className="v2-footer__copy-note">
                © {new Date().getFullYear()} {SITE_CONFIG.name} · Roboto Variable &amp; {t("系统中文字体", "system CJK fonts")}
              </span>
            </div>
          </div>

          <div className="v2-footer__navigation">
            {FOOTER_GROUPS.map((group) => (
              <div key={pick(locale, group.title)} className="v2-footer__link-group">
                <h2>{pick(locale, group.title)}</h2>
                <ul>
                  {group.links.map((item) => (
                    <li key={item.href}>
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="v2-footer__link"
                        >
                          {pick(locale, item.label)}
                        </a>
                      ) : (
                        <Link href={item.href} className="v2-footer__link">
                          {pick(locale, item.label)}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="v2-footer__bottom">
          <V2SegmentedControl
            options={themeOptions}
            value={v2Theme}
            onChange={setV2Theme}
            ariaLabel={t("切换外观主题", "Change theme")}
            className="v2-theme-segmented-control"
          />

          <div className="v2-footer__socials">
            {GITHUB_URL && (
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="v2-footer__social-link"
                aria-label="GitHub"
                title="GitHub"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.08 0-1.12.39-2.04 1.03-2.76-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.64 1.03 2.76 0 3.95-2.34 4.82-4.57 5.07.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z" />
                </svg>
              </a>
            )}
            <a
              href={publicFile("/rss.xml")}
              target="_blank"
              rel="noopener noreferrer"
              className="v2-footer__social-link"
              aria-label={t("RSS 订阅", "RSS feed")}
              title={t("RSS 订阅", "RSS feed")}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16" strokeLinecap="round" />
                <circle cx="5" cy="19" r="1.5" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href={publicFile("/llms.txt")}
              target="_blank"
              rel="noopener noreferrer"
              className="v2-footer__social-link"
              aria-label={t("llms.txt AI 索引", "AI index (llms.txt)")}
              title="llms.txt"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" strokeLinecap="round" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </a>
            <Link
              href="/blog"
              className="v2-footer__social-link"
              aria-label={t("原创博客", "Blog")}
              title={t("博客", "Blog")}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 0-3 3V4Z" strokeLinejoin="round" />
                <path d="M8 9h7M8 13h5" strokeLinecap="round" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Giant Outlined Fading Wordmark Banner with subtle pointer sheen.
            Rendered from the configured site name so any brand follows the style. */}
        <div
          className="v2-footer__wordmark-banner"
          aria-hidden="true"
          onMouseMove={handleWordmarkMove}
        >
          <svg
            viewBox="0 0 1200 190"
            className="v2-footer__wordmark-svg"
            preserveAspectRatio="xMidYMid meet"
          >
            <text
              className="v2-footer__wordmark-path"
              x="600"
              y="152"
              textAnchor="middle"
              textLength={1040}
              lengthAdjust="spacingAndGlyphs"
            >
              {SITE_CONFIG.name.toUpperCase()}
            </text>
            {/* Cobalt signature accent dot */}
            <circle className="v2-footer__wordmark-dot" cx="1168" cy="158" r="14" />
          </svg>
        </div>
      </div>
    </footer>
  );
}
