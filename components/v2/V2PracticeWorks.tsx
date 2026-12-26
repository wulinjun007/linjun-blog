"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePreferences } from "@/components/SitePreferences";
import { V2ArticleArtwork, V2Reveal, articleIllustrationSrc, hasArticleIllustration } from "./V2Primitives";

export interface FeaturedWorkItem {
  readonly index: string;
  readonly title: string;
  readonly desc: string;
  readonly tags: readonly string[];
  readonly year: string;
  readonly href: string;
}

interface CoverArt {
  /** Horizontal focal point shared by every crop */
  readonly x: string;
  /** Vertical focal point for the tall desktop crop */
  readonly y: string;
  /** Vertical focal point for the wide mobile crop */
  readonly wideY: string;
  /** Short label naming the illustration: [zh, en] */
  readonly caption: readonly [string, string];
}

// Focal points are tuned per painting so the subject stays inside the cropped frame.
const COVER_ART: Record<string, CoverArt> = {
  "draft-flow-permissions": { x: "62%", y: "50%", wideY: "50%", caption: ["纸鸟", "Paper bird"] },
  "multi-ai-review": { x: "62%", y: "50%", wideY: "50%", caption: ["节拍器", "Metronome"] },
  "feedback-scraper": { x: "62%", y: "50%", wideY: "50%", caption: ["折叠工具", "Pocket tool"] },
  "state-event-matrix": { x: "62%", y: "50%", wideY: "50%", caption: ["月下书页", "Moonlit pages"] },
};

const DEFAULT_COVER_ART: CoverArt = { x: "50%", y: "50%", wideY: "50%", caption: ["", ""] };

function coverSlug(href: string): string | null {
  const match = /^\/blog\/([^/?#]+)/.exec(href);
  return match ? match[1] : null;
}

const setVar = (el: HTMLElement, name: string, value: string) => {
  if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
};

export function V2PracticeWorks({ works }: { works: readonly FeaturedWorkItem[] }) {
  const { locale, t } = usePreferences();
  const deckRef = useRef<HTMLDivElement>(null);
  const plateRefs = useRef<Array<HTMLElement | null>>([]);

  // Gallery deck: plates stack with native sticky positioning. This only measures how
  // far each plate is covered by the next one and publishes --deck-cover / --deck-enter,
  // so the covered plate can recede. Nothing here moves the page or captures scrolling.
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck || works.length < 2) return;

    const plates = () => plateRefs.current.filter((el): el is HTMLElement => el !== null);

    let frame = 0;
    let listening = false;
    let observer: IntersectionObserver | null = null;

    const clear = () => {
      for (const el of plates()) {
        el.style.removeProperty("--deck-cover");
        el.style.removeProperty("--deck-enter");
        if (el.dataset.covered === "true") {
          delete el.dataset.covered;
          el.querySelector("a")?.removeAttribute("tabindex");
        }
      }
    };

    const measure = () => {
      frame = 0;
      const list = plates();
      const first = list[0];
      if (!first) return;

      // Below the deck breakpoint the plates flow normally; keep them untouched.
      if (window.getComputedStyle(first).position !== "sticky") {
        clear();
        return;
      }

      // The pin line comes from the stylesheet; the plates' rendered tops already include
      // any sticky offset, so one subtraction tells how far each plate is covered.
      const stickyTop = Number.parseFloat(window.getComputedStyle(first).top) || 0;

      for (let i = 0; i < list.length; i++) {
        const el = list[i];
        const next = list[i + 1];
        if (!next) {
          setVar(el, "--deck-cover", "0");
          continue;
        }

        const height = el.offsetHeight;
        const nextTop = next.getBoundingClientRect().top;
        const covered = Math.min(1, Math.max(0, (stickyTop + height - nextTop) / Math.max(1, height)));
        const value = covered.toFixed(4);

        setVar(el, "--deck-cover", value);
        setVar(next, "--deck-enter", value);

        // A fully hidden plate leaves the tab order; it returns as soon as it is visible again.
        const hidden = covered >= 0.995;
        if ((el.dataset.covered === "true") !== hidden) {
          el.dataset.covered = hidden ? "true" : "false";
          const link = el.querySelector("a");
          if (link) {
            if (hidden) link.setAttribute("tabindex", "-1");
            else link.removeAttribute("tabindex");
          }
        }
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    const stop = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const start = () => {
      if (listening) return;
      listening = true;
      measure();
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", schedule, { passive: true });
    };

    if (!window.IntersectionObserver) {
      start();
      return stop;
    }

    // Measure only while the deck is near the viewport.
    observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
        else stop();
      },
      { rootMargin: "320px 0px 320px 0px" },
    );
    observer.observe(deck);

    return () => {
      stop();
      observer?.disconnect();
    };
  }, [works.length]);

  const handleSurfacePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--glow-x", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--glow-y", `${e.clientY - rect.top}px`);
  };

  const total = String(works.length).padStart(2, "0");

  return (
    <section
      id="works"
      className="v2-section v2-section--spacious v2-works-gallery"
      aria-labelledby="v2-works-title"
    >
      {/* Subtle full-bleed atmospheric dot-matrix backdrop */}
      <div className="v2-works-gallery__backdrop" aria-hidden="true">
        <div className="v2-works-gallery__dots" />
      </div>

      <div className="v2-section-inner v2-works-gallery__inner">
        <header className="v2-works-gallery__head">
          <V2Reveal>
            <h2 id="v2-works-title" className="v2-section-title">
              {t("挑几篇文章，", "A few notes ")}
              <span>{t("慢慢读", "to start with")}</span>
            </h2>
          </V2Reveal>
          <V2Reveal className="v2-works-gallery__intro-wrap" delay={90}>
            <p className="v2-works-gallery__intro">
              {t("从这里开始，或者去文章页翻一翻全部归档。", "Start here or browse the full archive on the writing page.")}
            </p>
          </V2Reveal>
        </header>

        <div ref={deckRef} className="v2-works-gallery__deck">
          {works.map((work, idx) => {
            const slug = coverSlug(work.href);
            const illustrated = slug ? hasArticleIllustration(slug) : false;
            const art = (slug && COVER_ART[slug]) || DEFAULT_COVER_ART;
            const caption = illustrated ? art.caption[locale === "en" ? 1 : 0] : "";
            const last = idx === works.length - 1;

            return (
              <article
                key={work.index}
                ref={(el) => {
                  plateRefs.current[idx] = el;
                }}
                className="v2-work-plate"
                data-deck-card
                data-deck-last={last ? "true" : "false"}
              >
                <div className="v2-work-plate__surface" onPointerMove={handleSurfacePointerMove}>
                  <div className="v2-work-plate__body">
                    <div className="v2-work-plate__meta" aria-hidden="true">
                      <span className="v2-work-plate__meta-index">{work.index}</span>
                      <span className="v2-work-plate__meta-count">/ {total}</span>
                      <span className="v2-work-plate__meta-rule" />
                      <span className="v2-work-plate__meta-year">{work.year}</span>
                    </div>

                    <h3 className="v2-work-plate__title">
                      <Link href={work.href} className="v2-work-plate__link">
                        <span className="v2-work-plate__title-text">{work.title}</span>
                      </Link>
                    </h3>

                    <p className="v2-work-plate__desc">{work.desc}</p>

                    {work.tags.length > 0 && (
                      <ul className="v2-work-plate__tags">
                        {work.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    )}

                    <div className="v2-work-plate__foot">
                      <span className="v2-work-plate__cta" aria-hidden="true">
                        <span>{t("阅读全文", "Read post")}</span>
                        <span className="v2-work-plate__cta-arrow">→</span>
                      </span>
                      {caption && <span className="v2-work-plate__caption">{t("插画", "Illustration")} · {caption}</span>}
                    </div>
                  </div>

                  <div
                    className={`v2-work-plate__cover${illustrated ? "" : " v2-work-plate__cover--blank"}`}
                    style={
                      {
                        "--cover-x": art.x,
                        "--cover-y": art.y,
                        "--cover-wide-y": art.wideY,
                      } as React.CSSProperties
                    }
                    aria-hidden="true"
                  >
                    <div className="v2-work-plate__parallax">
                      <div className="v2-work-plate__media">
                        {illustrated && slug ? (
                          <img
                            src={articleIllustrationSrc(slug)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                          />
                        ) : slug ? (
                          <V2ArticleArtwork slug={slug} tone="ink" variant="featured" />
                        ) : (
                          <span className="v2-work-plate__ghost">{work.index}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <span className="v2-work-plate__shade" aria-hidden="true" />
                </div>
              </article>
            );
          })}
          <div className="v2-works-gallery__hold" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
