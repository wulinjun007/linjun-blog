"use client";

import type { WorkMenus } from "@/lib/content";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { buildIndex, matchSearch, type SearchEntry, type SearchIndex } from "@/lib/search";
import { publicFile, SITE_CONFIG, stripBasePath } from "@/lib/site-config";
import { SitePreferences, usePreferences } from "@/components/SitePreferences";
import { V2Header } from "@/components/v2/V2Header";
import { V2Footer } from "@/components/v2/V2Footer";
import { V2ScrollIndicator } from "@/components/v2/V2ScrollIndicator";
import { V2FloatingActions } from "@/components/v2/V2FloatingActions";

function isImeKeyEvent(e: KeyboardEvent | React.KeyboardEvent): boolean {
  const native = "nativeEvent" in e ? e.nativeEvent : e;
  return (
    native.isComposing ||
    native.key === "Process" ||
    native.keyCode === 229 ||
    native.which === 229
  );
}

// English tab titles, applied client-side when the reader switches language.
const englishTitles: Record<string, string> = {
  "/": `Explore the world with curiosity · ${SITE_CONFIG.name}`,
  "/about": `About ${SITE_CONFIG.author} · ${SITE_CONFIG.name}`,
  "/blog": `Writing · ${SITE_CONFIG.name}`,
  "/curated": `Reading notes · ${SITE_CONFIG.name}`,
  "/models": `Model guide · ${SITE_CONFIG.name}`,
  "/projects": `Projects · ${SITE_CONFIG.name}`,
};

type ShellProps = { children: ReactNode; menus: WorkMenus };

function ShellInner({ children, menus }: ShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, t } = usePreferences();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cached, setCached] = useState<{ locale: typeof locale; index: SearchIndex } | null>(null);
  const index = cached?.locale === locale ? cached.index : null;
  const [failed, setFailed] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const isComposingRef = useRef(false);
  const resultRefs = useRef<Array<HTMLAnchorElement | null>>([]);

  // Static metadata stays in Chinese. Use the translated heading on article pages.
  useEffect(() => {
    if (locale !== "en") return;
    const original = document.title;
    const article = document.querySelector(".reader-layout h1")?.textContent;
    const translated = englishTitles[pathname] ?? (article && `${article} · ${SITE_CONFIG.name}`);
    if (!translated) return;
    // Next can restore its static title after the language preference is applied.
    const syncTitle = () => {
      // usePathname() omits the deployment base path; location.pathname includes it.
      if (stripBasePath(location.pathname) === pathname && document.title !== translated) {
        document.title = translated;
      }
    };
    syncTitle();
    const observer = new MutationObserver(syncTitle);
    // Streamed metadata can place the title directly inside the body.
    const title = document.querySelector("head > title, body > title");
    if (title) observer.observe(title, { childList: true, characterData: true, subtree: true });
    observer.observe(document.head, { childList: true });
    observer.observe(document.body, { childList: true });
    return () => {
      observer.disconnect();
      if (document.title === translated) document.title = original;
    };
  }, [locale, pathname]);

  const results = index && searchOpen ? matchSearch(index, query) : [];

  useEffect(() => {
    setActiveIdx(0);
  }, [query, searchOpen, locale]);

  useEffect(() => {
    if (!searchOpen) return;
    const activeEl = resultRefs.current[activeIdx];
    if (activeEl) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }, [activeIdx, searchOpen, results.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isComposingRef.current || isImeKeyEvent(e)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setQuery("");
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!searchOpen) {
      isComposingRef.current = false;
      return;
    }
    const id = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(id);
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || index) return;
    const controller = new AbortController();
    setFailed(false);
    fetch(publicFile(locale === "en" ? "/search-index.en.json" : "/search-index.json"), { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Search index unavailable");
        return res.json();
      })
      .then((entries: SearchEntry[]) => setCached({ locale, index: buildIndex(entries) }))
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [searchOpen, index, locale]);

  const openSearch = () => {
    setQuery("");
    setSearchOpen(true);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isComposingRef.current || isImeKeyEvent(e)) return;
    if (!results.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((prev) => (prev + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      const target = results[activeIdx];
      if (target) {
        e.preventDefault();
        setSearchOpen(false);
        router.push(target.href);
      }
    }
  };

  return (
    <>
      <V2Header menus={menus} onOpenSearch={openSearch} />
      <V2ScrollIndicator />
      {children}
      <V2FloatingActions />
      <V2Footer />

      {searchOpen && (
        <div
          className="search-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="search-modal" role="dialog" aria-modal="true" aria-label={t("站内搜索", "Site search")}>
            <div className="search-input-row">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="search-input-icon"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="search"
                aria-label={t("搜索全站内容", "Search this site")}
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onCompositionStart={() => {
                  isComposingRef.current = true;
                }}
                onCompositionEnd={() => {
                  isComposingRef.current = false;
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={t("搜索博客、精选收录、模型或项目…", "Search posts, reading notes, models and projects…")}
              />
              {query && (
                <button
                  type="button"
                  className="search-clear-btn"
                  aria-label={t("清空搜索词", "Clear search")}
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                >
                  ×
                </button>
              )}
              <button
                type="button"
                className="search-esc-btn"
                onClick={() => setSearchOpen(false)}
              >
                ESC
              </button>
            </div>
            <div className="search-results" aria-live="polite">
              {results.length === 0 ? (
                <div className="search-empty">
                  {failed
                    ? t("搜索暂时不可用，请重新打开搜索重试。", "Search is unavailable. Reopen it to try again.")
                    : index
                      ? t(`未找到与 “${query}” 相关的内容`, `No results for “${query}”`)
                      : t("正在加载搜索索引…", "Loading search…")}
                </div>
              ) : (
                results.map((item, idx) => (
                  <Link
                    key={`${item.href}-${idx}`}
                    ref={(el) => {
                      resultRefs.current[idx] = el;
                    }}
                    href={item.href}
                    className={`search-result-item${idx === activeIdx ? " is-active" : ""}`}
                    prefetch={false}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setSearchOpen(false)}
                  >
                    <div className="search-result-top">
                      <span className="badge badge-neutral">{item.badge}</span>
                      <span className="search-result-title">{item.title}</span>
                      <span className="search-result-go" aria-hidden="true">↵</span>
                    </div>
                    <div className="search-result-sub">{item.sub}</div>
                  </Link>
                ))
              )}
            </div>
            <div className="search-modal-foot" aria-hidden="true">
              <span>{results.length > 0 ? t(`共 ${results.length} 条结果`, `${results.length} result${results.length === 1 ? "" : "s"}`) : t("站内本地索引", "Site index")}</span>
              <span>{t("↑↓ 选择 · ↵ 打开 · ESC 关闭", "↑↓ Select · ↵ Open · ESC Close")}</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function SiteShell({ children, menus }: ShellProps) {
  return (
    <SitePreferences>
      <ShellInner menus={menus}>{children}</ShellInner>
    </SitePreferences>
  );
}
