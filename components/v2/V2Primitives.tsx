"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { ILLUSTRATED_SLUGS, publicFile } from "@/lib/site-config";
import type { ArticleMeta } from "@/lib/content";

/* ============================================================
   1. Scroll Reveal Primitive (zero CLS, reduced-motion safe)
   ============================================================ */
export function V2Reveal({
  children,
  className = "",
  delay = 0,
  y = 18,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Server-rendered content stays readable until we can observe it below the fold.
  const [visible, setVisible] = useState(true);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !window.IntersectionObserver ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        el.getBoundingClientRect().top < window.innerHeight) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -36px 0px" },
    );
    io.observe(el);
    setVisible(false);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`v2-reveal${visible ? " is-visible" : ""}${className ? ` ${className}` : ""}`}
      style={
        {
          "--reveal-delay": `${delay}ms`,
          "--reveal-y": `${y}px`,
          transition: visible ? undefined : "none",
        } as CSSProperties
      }
    >
      {children}
    </div>
  );
}

/* ============================================================
   2. Sliding-Pill Segmented Control (ResizeObserver + Spring)
   ============================================================ */
export interface SegmentedOption<T extends string> {
  value: T;
  label: ReactNode;
  ariaLabel?: string;
  title?: string;
}

export function V2SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className = "",
  role = "group",
  focusable = true,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  ariaLabel: string;
  className?: string;
  role?: "group" | "tablist";
  focusable?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const btnRefs = useRef<Map<T, HTMLButtonElement>>(new Map());
  const [pill, setPill] = useState<{ left: number; top: number; width: number; height: number; ready: boolean }>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    ready: false,
  });

  const measure = () => {
    const active = btnRefs.current.get(value);
    if (!active) return;
    setPill({
      left: active.offsetLeft,
      top: active.offsetTop,
      width: active.offsetWidth,
      height: active.offsetHeight,
      ready: true,
    });
  };

  useLayoutEffect(() => {
    measure();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, options.length]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div
      ref={containerRef}
      className={`v2-segmented${className ? ` ${className}` : ""}`}
      role={role}
      aria-label={ariaLabel}
      data-ready={pill.ready ? "true" : "false"}
    >
      <span
        className="v2-segmented__indicator"
        aria-hidden="true"
        style={{
          transform: `translate3d(${pill.left}px, ${pill.top}px, 0)`,
          width: `${pill.width}px`,
          height: `${pill.height}px`,
        }}
      />
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            ref={(node) => {
              if (node) btnRefs.current.set(opt.value, node);
              else btnRefs.current.delete(opt.value);
            }}
            type="button"
            role={role === "tablist" ? "tab" : undefined}
            aria-selected={role === "tablist" ? selected : undefined}
            aria-pressed={role === "group" ? selected : undefined}
            aria-label={opt.ariaLabel}
            title={opt.title}
            tabIndex={focusable ? 0 : -1}
            data-selected={selected ? "true" : "false"}
            className="v2-segmented__btn"
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/* ============================================================
   3. Bespoke Editorial SVG Artwork per Article
      Geometric printmaking motifs in the template's cobalt palette
   ============================================================ */

/* Real ink illustrations (near-2:1 banners) for the sample posts.
   Shared by /blog featured cards, list covers, and reader banners.
   Posts outside this set fall back to generated SVG artwork. */
const ARTICLE_ILLUSTRATION_SLUGS = new Set(ILLUSTRATED_SLUGS);

export function hasArticleIllustration(slug: string): boolean {
  return ARTICLE_ILLUSTRATION_SLUGS.has(slug);
}

export function articleIllustrationSrc(slug: string, thumbnail = false): string {
  return publicFile(`/ink/${slug}${thumbnail ? "-sm" : ""}.webp`);
}

interface ArtPalette {
  bg1: string;
  bg2: string;
  bg3: string;
  line: string;
  accent: string;
  glow: string;
}

const ART_PALETTES: Record<ArticleMeta["tone"], ArtPalette> = {
  ink: {
    bg1: "#142058",
    bg2: "#2338c9",
    bg3: "#0e1538",
    line: "rgba(214, 226, 255, 0.34)",
    accent: "#7aa2ff",
    glow: "rgba(98, 148, 255, 0.45)",
  },
  sage: {
    bg1: "#163532",
    bg2: "#275b53",
    bg3: "#0f2222",
    line: "rgba(210, 245, 236, 0.32)",
    accent: "#6ee7c8",
    glow: "rgba(74, 209, 174, 0.36)",
  },
  mint: {
    bg1: "#122b44",
    bg2: "#1f597d",
    bg3: "#0b1a2c",
    line: "rgba(202, 238, 255, 0.32)",
    accent: "#56d4ff",
    glow: "rgba(56, 189, 248, 0.38)",
  },
  slate: {
    bg1: "#1d2236",
    bg2: "#333f63",
    bg3: "#121626",
    line: "rgba(216, 224, 248, 0.3)",
    accent: "#9ba9ff",
    glow: "rgba(132, 148, 255, 0.34)",
  },
  sand: {
    bg1: "#2f2419",
    bg2: "#5c4328",
    bg3: "#1c150f",
    line: "rgba(255, 235, 205, 0.3)",
    accent: "#f4c27a",
    glow: "rgba(244, 194, 122, 0.34)",
  },
};

function resolveMotif(slug: string, tone: ArticleMeta["tone"]): number {
  // Keyword-based matching is optional; a post can pin a motif by slug keyword.
  const motifByKeyword: Array<[RegExp, number]> = [
    [/search|seo|index/, 0],
    [/layout|swiss|grid|ui/, 1],
    [/agent|workflow|node/, 2],
    [/tool|stack|pipeline/, 3],
    [/context|strata|layer/, 4],
    [/model|token|wave|harmonic/, 5],
    [/story|narrative|arc|note/, 6],
  ];
  for (const [pattern, motif] of motifByKeyword) {
    if (pattern.test(slug)) return motif;
  }
  const fallback: Record<ArticleMeta["tone"], number> = {
    ink: 1,
    sage: 0,
    mint: 2,
    slate: 4,
    sand: 6,
  };
  return fallback[tone] ?? 0;
}

export function V2ArticleArtwork({
  slug,
  tone,
  variant = "cover",
}: {
  slug: string;
  tone: ArticleMeta["tone"];
  variant?: "cover" | "featured";
}) {
  // Illustrated originals use their real ink banner; list thumbnails get the -sm file.
  if (hasArticleIllustration(slug)) {
    return (
      <img
        className="v2-art-img"
        src={articleIllustrationSrc(slug, variant === "cover")}
        alt=""
        loading={variant === "featured" ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
      />
    );
  }
  const p = ART_PALETTES[tone] || ART_PALETTES.ink;
  const motif = resolveMotif(slug, tone);
  const uid = `art-${variant}-${slug.replace(/[^a-z0-9]/gi, "")}`;

  return (
    <svg
      viewBox="0 0 360 220"
      preserveAspectRatio="xMidYMid slice"
      className="v2-art-svg"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p.bg1} />
          <stop offset="52%" stopColor={p.bg2} />
          <stop offset="100%" stopColor={p.bg3} />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="74%" cy="28%" r="64%">
          <stop offset="0%" stopColor={p.glow} />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>

      <rect width="360" height="220" fill={`url(#${uid}-bg)`} />
      <rect width="360" height="220" fill={`url(#${uid}-glow)`} />

      {/* Motif 0: SEO / GEO Signal Lattice */}
      {motif === 0 && (
        <g stroke={p.line} fill="none" strokeWidth="1">
          {[44, 88, 132, 176].map((y) => (
            <line key={y} x1="0" y1={y} x2="360" y2={y} opacity="0.45" />
          ))}
          {[72, 144, 216, 288].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="220" opacity="0.45" />
          ))}
          <circle cx="252" cy="74" r="76" stroke={p.accent} opacity="0.32" />
          <circle cx="252" cy="74" r="46" stroke={p.accent} opacity="0.58" />
          <circle cx="252" cy="74" r="18" fill={p.accent} fillOpacity="0.22" stroke={p.accent} />
          <circle cx="252" cy="74" r="4" fill="#ffffff" stroke="none" />
          <path d="M40 168 L116 132 L182 146 L252 74" stroke={p.accent} strokeWidth="1.6" />
          <circle cx="116" cy="132" r="3" fill={p.accent} stroke="none" />
          <circle cx="182" cy="146" r="3" fill={p.accent} stroke="none" />
        </g>
      )}

      {/* Motif 1: Minimal Cobalt Swiss Typography & Grid */}
      {motif === 1 && (
        <g fill="none">
          <rect x="28" y="26" width="304" height="168" rx="14" stroke={p.line} strokeWidth="1" />
          <line x1="154" y1="26" x2="154" y2="194" stroke={p.line} strokeWidth="1" />
          <line x1="28" y1="86" x2="332" y2="86" stroke={p.line} strokeWidth="1" />
          <rect x="46" y="44" width="66" height="10" rx="5" fill="rgba(255,255,255,0.68)" />
          <rect x="46" y="62" width="44" height="6" rx="3" fill="rgba(255,255,255,0.28)" />
          <rect x="174" y="44" width="136" height="24" rx="12" fill={p.accent} fillOpacity="0.24" stroke={p.accent} strokeWidth="1" />
          <circle cx="91" cy="140" r="32" stroke={p.accent} strokeWidth="1.4" />
          <circle cx="91" cy="140" r="14" fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.7)" strokeWidth="1" />
          <path d="M174 114 H304 M174 134 H284 M174 154 H254" stroke={p.line} strokeWidth="3" strokeLinecap="round" />
          <path d="M174 174 H220" stroke={p.accent} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      )}

      {/* Motif 2: Agent Workflow Node Topology */}
      {motif === 2 && (
        <g fill="none">
          <path
            d="M44 148 C108 148, 108 68, 174 68 C236 68, 236 140, 312 140"
            stroke={p.accent}
            strokeWidth="1.6"
          />
          <path
            d="M44 92 C112 92, 126 154, 198 154 C252 154, 266 76, 316 76"
            stroke={p.line}
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />
          {[
            [44, 148, 7],
            [174, 68, 11],
            [312, 140, 8],
            [198, 154, 6],
            [316, 76, 6],
          ].map(([cx, cy, r], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r={r + 8} stroke={p.line} strokeWidth="0.9" opacity="0.55" />
              <circle cx={cx} cy={cy} r={r} fill={idx === 1 ? p.accent : "rgba(255,255,255,0.2)"} stroke="#ffffff" strokeWidth="1.2" />
            </g>
          ))}
        </g>
      )}

      {/* Motif 3: Modular Isometric Stack */}
      {motif === 3 && (
        <g fill="none">
          {[0, 1, 2, 3].map((i) => {
            const y = 52 + i * 28;
            return (
              <g key={i} transform={`translate(${i * 12}, 0)`}>
                <path
                  d={`M76 ${y + 22} L180 ${y - 12} L284 ${y + 22} L180 ${y + 56} Z`}
                  fill={i === 1 ? p.accent : "rgba(255,255,255,0.06)"}
                  fillOpacity={i === 1 ? 0.24 : 1}
                  stroke={i === 1 ? p.accent : p.line}
                  strokeWidth={i === 1 ? 1.5 : 1}
                />
              </g>
            );
          })}
        </g>
      )}

      {/* Motif 4: Context Engineering Strata */}
      {motif === 4 && (
        <g fill="none">
          {[0, 1, 2, 3, 4].map((i) => {
            const y = 38 + i * 32;
            const w = 150 + ((i * 47) % 130);
            return (
              <g key={i}>
                <rect
                  x={42 + i * 10}
                  y={y}
                  width={w}
                  height="20"
                  rx="10"
                  fill={i === 2 ? p.accent : "rgba(255,255,255,0.08)"}
                  fillOpacity={i === 2 ? 0.3 : 1}
                  stroke={i === 2 ? p.accent : p.line}
                  strokeWidth="1"
                />
                <circle cx={56 + i * 10} cy={y + 10} r="3" fill={i === 2 ? "#ffffff" : p.accent} />
              </g>
            );
          })}
        </g>
      )}

      {/* Motif 5: LLM Attention Wave Harmonics */}
      {motif === 5 && (
        <g fill="none">
          {[0, 1, 2, 3, 4].map((i) => {
            const dy = i * 18 - 36;
            return (
              <path
                key={i}
                d={`M-10 ${118 + dy} C70 ${56 + dy}, 145 ${176 + dy}, 225 ${98 + dy} S320 ${54 + dy}, 370 ${112 + dy}`}
                stroke={i === 2 ? p.accent : p.line}
                strokeWidth={i === 2 ? 2 : 1.1}
                opacity={i === 2 ? 0.95 : 0.52}
              />
            );
          })}
          <circle cx="225" cy="98" r="24" stroke={p.accent} strokeWidth="1" opacity="0.45" />
          <circle cx="225" cy="98" r="5" fill="#ffffff" />
        </g>
      )}

      {/* Motif 6: Narrative Psychology Arc */}
      {motif === 6 && (
        <g fill="none">
          <path d="M24 176 Q140 168 192 92 T338 56" stroke={p.accent} strokeWidth="2" />
          <path d="M24 190 Q148 182 204 114 T338 78" stroke={p.line} strokeWidth="1.1" />
          <path d="M24 160 Q132 154 180 72 T338 36" stroke={p.line} strokeWidth="1.1" opacity="0.6" />
          <circle cx="192" cy="92" r="28" fill={p.accent} fillOpacity="0.16" stroke={p.accent} strokeWidth="1.2" />
          <circle cx="192" cy="92" r="4.5" fill="#ffffff" />
          <line x1="192" y1="92" x2="192" y2="196" stroke={p.line} strokeDasharray="3 4" />
        </g>
      )}
    </svg>
  );
}
