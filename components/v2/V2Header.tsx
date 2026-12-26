"use client";

import type { WorkMenus } from "@/lib/content";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GITHUB_URL, SITE_CONFIG } from "@/lib/site-config";
import { AnimatedAvatar } from "@/components/AnimatedAvatar";
import { LanguageSwitcher, usePreferences, type V2ThemeMode } from "@/components/SitePreferences";
import { V2SegmentedControl } from "./V2Primitives";

export function V2Header({ menus, onOpenSearch: _onOpenSearch }: { menus: WorkMenus; onOpenSearch?: () => void }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { locale, v2Theme, resolvedV2Theme, setV2Theme, t } = usePreferences();
  const workColumns = menus[locale];
  const [scrolled, setScrolled] = useState(false);
  const [darkNav, setDarkNav] = useState(isHome);
  const [darkRuler, setDarkRuler] = useState(isHome);
  const [worksOpen, setWorksOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hoverPill, setHoverPill] = useState<{ left: number; width: number; visible: boolean }>({
    left: 0,
    width: 0,
    visible: false,
  });

  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const openedByHoverRef = useRef<number | null>(null);

  const mobileThemeOptions = useMemo<Array<{ value: V2ThemeMode; label: string }>>(
    () => [
      { value: "system", label: t("系统", "System") },
      { value: "light", label: t("浅色", "Light") },
      { value: "dark", label: t("深色", "Dark") },
    ],
    [t],
  );

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openWorksDropdown = useCallback(
    (viaHover = false) => {
      clearCloseTimer();
      if (viaHover && !worksOpen) {
        openedByHoverRef.current = Date.now();
      } else if (!viaHover) {
        openedByHoverRef.current = null;
      }
      setWorksOpen(true);
    },
    [clearCloseTimer, worksOpen],
  );

  const scheduleClose = useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setWorksOpen(false);
      openedByHoverRef.current = null;
      closeTimerRef.current = null;
    }, 150);
  }, [clearCloseTimer]);

  const closeImmediately = useCallback(() => {
    clearCloseTimer();
    openedByHoverRef.current = null;
    setWorksOpen(false);
  }, [clearCloseTimer]);

  const handleWorksTriggerClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      clearCloseTimer();
      const isPointerClick = e.detail > 0;
      const hoveredAt = openedByHoverRef.current;

      if (!worksOpen) {
        openWorksDropdown(false);
        return;
      }

      // First click right after mouse hover keeps the panel open; second click collapses it.
      if (isPointerClick && hoveredAt !== null && Date.now() - hoveredAt < 650) {
        openedByHoverRef.current = null;
        return;
      }

      closeImmediately();
    },
    [clearCloseTimer, closeImmediately, openWorksDropdown, worksOpen],
  );

  useEffect(() => {
    return () => clearCloseTimer();
  }, [clearCloseTimer]);

  useEffect(() => {
    const syncHeaderTone = () => {
      setScrolled(window.scrollY > 14);
      const hero = isHome && document.querySelector(".v2-hero");
      if (!hero) {
        setDarkNav(false);
        setDarkRuler(false);
        return;
      }

      const sectionIsDark = resolvedV2Theme === "dark";
      if (!sectionIsDark) {
        setDarkNav(false);
        setDarkRuler(false);
        return;
      }

      const horizon = hero.getBoundingClientRect().bottom - (window.innerWidth <= 640 ? 120 : 160);
      const works = document.getElementById("works")?.getBoundingClientRect();
      const onDark = (y: number) =>
        y < horizon || (works != null && works.top <= y && y < works.bottom);
      setDarkNav(onDark(36));
      setDarkRuler(onDark(window.innerHeight / 2));
    };

    syncHeaderTone();
    const rafId = window.requestAnimationFrame(syncHeaderTone);
    window.addEventListener("scroll", syncHeaderTone, { passive: true });
    window.addEventListener("resize", syncHeaderTone, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncHeaderTone);
      window.removeEventListener("resize", syncHeaderTone);
    };
  }, [isHome, resolvedV2Theme]);

  useEffect(() => {
    closeImmediately();
    setMobileOpen(false);
  }, [pathname, closeImmediately]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeImmediately();
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [closeImmediately]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/curated") {
      return pathname === "/curated" || pathname.startsWith("/curated/") || pathname === "/models";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const moveHoverPill = (target: HTMLElement) => {
    const container = menuRef.current;
    if (!container) return;
    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    setHoverPill({
      left: tRect.left - cRect.left,
      width: tRect.width,
      visible: true,
    });
  };

  return (
    <>
      <header
        data-dark-ruler={darkRuler || undefined}
        className={`v2-nav${scrolled ? " v2-nav--scrolled" : ""}${darkNav ? " v2-nav--over-dark" : ""}${worksOpen ? " v2-nav--dropdown-open" : ""}`}
        onPointerLeave={(e) => {
          if (e.pointerType !== "mouse") return;
          setHoverPill((prev) => ({ ...prev, visible: false }));
          if (worksOpen) scheduleClose();
        }}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") clearCloseTimer();
        }}
      >
        <nav className="v2-nav__content" aria-label={t("主导航", "Main navigation")}>
          <div className="v2-nav__brand">
            <Link href="/" className="v2-nav__logo" aria-label={`${SITE_CONFIG.name} ${t("首页", "home")}`}>
              <AnimatedAvatar className="v2-nav__logo-mark" linked />
              <span className="v2-nav__logo-wordmark">{SITE_CONFIG.name}</span>
            </Link>
          </div>

          <div
            ref={menuRef}
            className="v2-nav__menu"
            onPointerLeave={(e) => {
              if (e.pointerType === "mouse") {
                setHoverPill((prev) => ({ ...prev, visible: false }));
              }
            }}
          >
            <span
              className="v2-nav__hover-pill"
              aria-hidden="true"
              data-visible={hoverPill.visible ? "true" : "false"}
              style={{
                transform: `translate3d(${hoverPill.left}px, 0, 0)`,
                width: `${hoverPill.width}px`,
              }}
            />

            <Link
              href="/blog"
              className={`v2-nav__item${isActive("/blog") ? " v2-nav__item--current" : ""}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                moveHoverPill(e.currentTarget);
                if (worksOpen) scheduleClose();
              }}
              onFocus={(e) => moveHoverPill(e.currentTarget)}
            >
              {t("文章", "Writing")}
            </Link>

            <div className="v2-nav__menu-item">
              <button
                type="button"
                className={`v2-nav__item${worksOpen || isActive("/projects") ? " v2-nav__item--current" : ""}`}
                aria-expanded={worksOpen}
                aria-controls="v2-mega-panel"
                onPointerEnter={(e) => {
                  if (e.pointerType !== "mouse") return;
                  moveHoverPill(e.currentTarget);
                  openWorksDropdown(true);
                }}
                onFocus={(e) => moveHoverPill(e.currentTarget)}
                onClick={handleWorksTriggerClick}
              >
                <span>{t("作品", "Work")}</span>
                <span className={`v2-nav__chevron${worksOpen ? " is-open" : ""}`} aria-hidden="true">
                  <svg width="8" height="5" viewBox="0 0 8 5" fill="none">
                    <path
                      d="M1 1L4 4L7 1"
                      stroke="currentColor"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </button>
            </div>

            <Link
              href="/curated"
              className={`v2-nav__item${isActive("/curated") ? " v2-nav__item--current" : ""}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                moveHoverPill(e.currentTarget);
                if (worksOpen) scheduleClose();
              }}
              onFocus={(e) => moveHoverPill(e.currentTarget)}
            >
              {t("收藏", "Bookmarks")}
            </Link>

            <Link
              href="/about"
              className={`v2-nav__item${isActive("/about") ? " v2-nav__item--current" : ""}`}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                moveHoverPill(e.currentTarget);
                if (worksOpen) scheduleClose();
              }}
              onFocus={(e) => moveHoverPill(e.currentTarget)}
            >
              {t("关于", "About")}
            </Link>
          </div>

          <div className="v2-nav__controls">
            <LanguageSwitcher />

            <button
              type="button"
              className="v2-nav__mobile-toggle"
              aria-label={t("打开导航菜单", "Open menu")}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen(true)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </nav>
      </header>

      {/* Desktop Reversible Curtain Popover for 作品 */}
      <button
        type="button"
        className="v2-mega-backdrop"
        data-open={worksOpen ? "true" : "false"}
        tabIndex={worksOpen ? 0 : -1}
        aria-hidden={!worksOpen}
        inert={!worksOpen}
        aria-label={t("关闭作品菜单", "Close work menu")}
        onClick={closeImmediately}
      />

      <div
        id="v2-mega-panel"
        className="v2-mega-popover"
        data-open={worksOpen ? "true" : "false"}
        aria-hidden={!worksOpen}
        inert={!worksOpen}
        role="region"
        aria-label={t("作品导航", "Work navigation")}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") clearCloseTimer();
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") scheduleClose();
        }}
      >
        <div className="v2-mega-popover__inner">
          <div className="v2-mega-grid">
            {workColumns.map((col, colIdx) => (
              <div
                key={col.heading}
                className="v2-mega-col"
                style={{ "--col-i": colIdx } as React.CSSProperties}
              >
                <h2>
                  <Link href={col.href} tabIndex={worksOpen ? 0 : -1} onClick={closeImmediately}>
                    {col.heading}
                  </Link>
                </h2>
                <ul>
                  {col.items.map((item) => (
                    <li key={`${col.heading}-${item.label}`}>
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="v2-mega-link"
                          tabIndex={worksOpen ? 0 : -1}
                          onClick={closeImmediately}
                        >
                          <span className="v2-mega-link__title">
                            {item.label}
                            <span className="v2-mega-link__arrow" aria-hidden="true">↗</span>
                          </span>
                          <span className="v2-mega-link__desc">{item.desc}</span>
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="v2-mega-link"
                          tabIndex={worksOpen ? 0 : -1}
                          onClick={closeImmediately}
                        >
                          <span className="v2-mega-link__title">
                            {item.label}
                            <span className="v2-mega-link__arrow" aria-hidden="true">→</span>
                          </span>
                          <span className="v2-mega-link__desc">{item.desc}</span>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="v2-mega-footer">
            <Link
              href="/projects"
              className="v2-mega-footer__link"
              tabIndex={worksOpen ? 0 : -1}
              onClick={closeImmediately}
            >
              <span>{t("查看全部作品（设计案例 / 独立产品 / 交互实验）", "View all work (Cases / Products / Experiments)")}</span>
              <span aria-hidden="true">→</span>
            </Link>
            {GITHUB_URL && (
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="v2-mega-footer__link"
                tabIndex={worksOpen ? 0 : -1}
                onClick={closeImmediately}
              >
                <span>GitHub</span>
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <button
        type="button"
        className="v2-drawer-backdrop"
        data-open={mobileOpen ? "true" : "false"}
        tabIndex={mobileOpen ? 0 : -1}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        aria-label={t("关闭导航抽屉", "Close navigation")}
        onClick={() => setMobileOpen(false)}
      />

      <div
        className="v2-drawer"
        data-open={mobileOpen ? "true" : "false"}
        role="dialog"
        aria-modal={mobileOpen ? "true" : undefined}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        aria-label={t("移动端导航", "Mobile navigation")}
      >
        <div className="v2-drawer__header">
          <div className="v2-drawer__brand">
            <AnimatedAvatar className="v2-nav__logo-mark" />
            <strong>{SITE_CONFIG.name}</strong>
          </div>
          <button
            type="button"
            className="v2-drawer__close"
            tabIndex={mobileOpen ? 0 : -1}
            aria-label={t("关闭菜单", "Close menu")}
            onClick={() => setMobileOpen(false)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <nav className="v2-drawer__links" aria-label={t("移动端栏目", "Sections")}>
          {[
            { label: t("首页", "Home"), href: "/" },
            { label: t("文章", "Writing"), href: "/blog" },
            { label: t("作品", "Work"), href: "/projects" },
            { label: t("收藏", "Bookmarks"), href: "/curated" },
            { label: t("关于", "About"), href: "/about" },
          ].map((item, idx) => (
            <Link
              key={item.href}
              href={item.href}
              tabIndex={mobileOpen ? 0 : -1}
              className={isActive(item.href) ? "is-active" : undefined}
              style={{ "--link-i": idx } as React.CSSProperties}
              onClick={() => setMobileOpen(false)}
            >
              <span>{item.label}</span>
              <span className="v2-drawer__link-arrow" aria-hidden="true">→</span>
            </Link>
          ))}
        </nav>

        <div className="v2-drawer__footer">
          <span className="v2-drawer__footer-label">{t("外观主题", "Theme")}</span>
          <V2SegmentedControl
            options={mobileThemeOptions}
            value={v2Theme}
            onChange={setV2Theme}
            ariaLabel={t("切换外观主题", "Change theme")}
            className="v2-drawer__theme-control"
          />
        </div>
      </div>
    </>
  );
}
