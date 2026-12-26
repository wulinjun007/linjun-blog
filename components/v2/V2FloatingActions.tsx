"use client";

import { usePreferences } from "@/components/SitePreferences";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CONTACT_PANEL, GITHUB_URL, SITE_CONFIG, pick } from "@/lib/site-config";
import { AnimatedAvatar } from "@/components/AnimatedAvatar";
import { V2SegmentedControl } from "./V2Primitives";

export function V2FloatingActions() {
  const { locale, t } = usePreferences();
  const CONTACT_TABS = [
    { value: "connect" as const, label: t("交流与订阅", "Connect") },
    { value: "links" as const, label: t("站内直达", "Quick links") },
  ];
  const [showTop, setShowTop] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);
  const [scrollRatio, setScrollRatio] = useState(0);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"connect" | "links">("connect");
  const [copied, setCopied] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 800px)");
    const syncNarrow = () => setIsNarrow(mq.matches);
    syncNarrow();
    mq.addEventListener("change", syncNarrow);
    return () => mq.removeEventListener("change", syncNarrow);
  }, []);

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const y = window.scrollY;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setShowTop(y > 280);
      setScrollRatio(Math.min(1, Math.max(0, y / max)));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!open) return;
      const target = e.target as Node | null;
      if (
        target &&
        !wrapperRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const copySite = async () => {
    try {
      await navigator.clipboard.writeText(`${SITE_CONFIG.url}/rss.xml`);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const ringRadius = 21;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - scrollRatio);

  return (
    <>
      <div
        ref={wrapperRef}
        className="v2-floating-actions"
        data-dialog-open={open ? "true" : "false"}
      >
        <button
          type="button"
          className="v2-float-btn v2-float-btn--contact"
          aria-label={open ? t("关闭联系面板", "Close contact panel") : t("和我聊聊", "Let’s talk")}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="v2-float-btn__icon-stack" aria-hidden="true">
            <svg
              className="v2-float-btn__svg v2-float-btn__svg--coffee"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M4 6h12v7a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V6Z" />
              <path d="M16 8h2a3 3 0 0 1 0 6h-2" />
              <path d="M3 21h15" strokeLinecap="round" />
            </svg>
            <svg
              className="v2-float-btn__svg v2-float-btn__svg--close"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
            >
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          </span>
          <span className="v2-float-btn__label">{t("和我聊聊", "Let’s talk")}</span>
        </button>

        <button
          type="button"
          className="v2-float-btn v2-float-btn--top"
          data-visible={showTop ? "true" : "false"}
          tabIndex={showTop || isNarrow ? 0 : -1}
          aria-label={t("回到顶部", "Back to top")}
          onClick={() => {
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
          }}
        >
          <svg
            className="v2-float-btn__ring"
            viewBox="0 0 48 48"
            aria-hidden="true"
          >
            <circle
              cx="24"
              cy="24"
              r={ringRadius}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" aria-hidden="true">
            <path d="M12 18V6M6.5 11.5 12 6l5.5 5.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="v2-float-btn__label">{t("回到顶部", "Back to top")}</span>
        </button>
      </div>

      <div
        ref={popoverRef}
        className="v2-contact-popover"
        data-open={open ? "true" : "false"}
        aria-hidden={!open}
        inert={!open}
        role="dialog"
        aria-label={t("和我聊聊", "Let’s talk")}
      >
        <div className="v2-contact-panel">
          <div className="v2-contact-panel__header">
            <div className="v2-contact-panel__heading">
              <span className="v2-contact-panel__dot" aria-hidden="true" />
              <h2>{t("和我聊聊", "Let’s talk")}</h2>
            </div>
            <button
              type="button"
              className="v2-contact-panel__close"
              tabIndex={open ? 0 : -1}
              aria-label={t("关闭", "Close")}
              onClick={() => setOpen(false)}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <V2SegmentedControl
            options={CONTACT_TABS}
            value={tab}
            onChange={setTab}
            ariaLabel={t("切换联系面板视图", "Contact and links")}
            role="tablist"
            focusable={open}
            className="v2-contact-tabs-control"
          />

          <div className="v2-contact-body" key={tab}>
            {tab === "connect" ? (
              <div className="v2-contact-connect">
                <span className="v2-contact-avatar-ring">
                  <AnimatedAvatar className="v2-contact-avatar" />
                </span>
                <p className="v2-contact-note">{pick(locale, CONTACT_PANEL.note)}</p>
                <button
                  type="button"
                  className="v2-contact-copy"
                  tabIndex={open ? 0 : -1}
                  data-copied={copied ? "true" : "false"}
                  onClick={copySite}
                >
                  <span>{copied ? t("已复制 RSS 订阅地址", "RSS link copied") : `${SITE_CONFIG.url.replace(/^https?:\/\//, "")}/rss.xml`}</span>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    {copied ? (
                      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                    ) : (
                      <>
                        <rect x="9" y="9" width="11" height="11" rx="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </>
                    )}
                  </svg>
                </button>
                {GITHUB_URL && (
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    tabIndex={open ? 0 : -1}
                    className="v2-btn v2-btn--main v2-btn--capsule"
                  >
                    {t("访问 GitHub ↗", "Visit GitHub ↗")}
                  </a>
                )}
              </div>
            ) : (
              <div className="v2-contact-links">
                {[
                  { label: t("博客专栏", "Blog"), href: "/blog" },
                  { label: t("收藏精读", "Reading notes"), href: "/curated" },
                  { label: t("模型使用笔记", "Model guide"), href: "/models" },
                  { label: t("作品与项目", "Projects"), href: "/projects" },
                  { label: t(`关于 ${SITE_CONFIG.author}`, `About ${SITE_CONFIG.author}`), href: "/about" },
                ].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    tabIndex={open ? 0 : -1}
                    onClick={() => setOpen(false)}
                  >
                    <span>{item.label}</span>
                    <span className="v2-contact-links__arrow" aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <p className="v2-contact-footer">{t("你好！我是", "Hi, I’m")} {SITE_CONFIG.author}</p>
        </div>
      </div>
    </>
  );
}
