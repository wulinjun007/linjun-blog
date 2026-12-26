"use client";

import Link from "next/link";
import { usePreferences } from "@/components/SitePreferences";
import { useEffect, useMemo, useRef, useState } from "react";
import { V2Reveal } from "./V2Primitives";

function usePlayback(ref: React.RefObject<HTMLDivElement | null>) {
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => setRunning(visible && !document.hidden && !motion.matches);
    const observer = new IntersectionObserver((entries) => {
      // A jump to #docs can batch the initial off-screen and visible observations.
      visible = entries[entries.length - 1].isIntersecting;
      sync();
    });
    observer.observe(el);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [ref]);

  return running;
}

/* ============================================================
   2. Smoothly Pausable Glossy Vinyl Disc (#docs)
   ============================================================ */

function VinylDisc({
  label,
  accent,
  textColor = "#0a0a0a",
}: {
  label: string;
  accent: string;
  textColor?: string;
}) {
  const id = useMemo(() => `vinyl-${label.toLowerCase().replace(/[^a-z0-9]/g, "")}`, [label]);
  return (
    <div
      className="v2-vinyl-stage"
      style={{ "--vinyl-accent": accent } as React.CSSProperties}
      aria-hidden="true"
    >
      <div className="v2-vinyl">
        <svg viewBox="0 0 128 128" className="v2-vinyl__svg">
          <defs>
            <radialGradient id={`${id}-body`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1e2026" />
              <stop offset="55%" stopColor="#101115" />
              <stop offset="85%" stopColor="#191b21" />
              <stop offset="100%" stopColor="#08080b" />
            </radialGradient>
            <linearGradient id={`${id}-sheen`} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="rgba(255,255,255,0.24)" />
              <stop offset="28%" stopColor="rgba(255,255,255,0.02)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.18)" />
              <stop offset="72%" stopColor="rgba(255,255,255,0.02)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.2)" />
            </linearGradient>
          </defs>

          <circle cx="64" cy="64" r="61" fill={`url(#${id}-body)`} stroke="rgba(255,255,255,0.09)" strokeWidth="1" />
          {[55, 50, 45, 40, 35, 30].map((r) => (
            <circle
              key={r}
              cx="64"
              cy="64"
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.068)"
              strokeWidth="0.7"
            />
          ))}
          {/* The grooves catch the light as they spin. Keep the type upright even when paused. */}
          <g className="v2-vinyl__rotor">
            <circle cx="64" cy="64" r="60" fill={`url(#${id}-sheen)`} />
            <circle cx="64" cy="64" r="55" fill="none" stroke="#fff" strokeOpacity=".38" strokeDasharray="32 314" />
            <circle cx="64" cy="64" r="30" fill="none" stroke="#fff" strokeOpacity=".3" strokeDasharray="16 173" strokeDashoffset="-88" />
          </g>
          <circle cx="64" cy="64" r="24.5" fill={accent} />
          <circle cx="64" cy="64" r="24" fill="none" stroke="rgba(0,0,0,0.12)" strokeWidth="1" />
          <text
            x="64"
            y="59"
            textAnchor="middle"
            fill={textColor}
            fontSize="10.5"
            fontWeight="650"
            letterSpacing="0.01em"
          >
            {label}
          </text>
          <circle cx="64" cy="64" r="2.6" fill="#fafafa" stroke="rgba(0,0,0,0.25)" strokeWidth="0.8" />
        </svg>
      </div>
    </div>
  );
}

/* ============================================================
   3. Seamless Periodic 5-Line Signal Wave Chart
      Integer frequencies guarantee zero loop jump + bidirectional hover!
   ============================================================ */

const TREND_SERIES = [
  {
    label: "原创博客", labelEn: "Original posts", code: "Blog", href: "/blog",
    accent: "#f2c14e", textColor: "#141414", colorVar: "var(--v2-trend-0)",
    baseY: 52, phase: 0.25, freq: 2, tagX: 24, tagY: 15,
  },
  {
    label: "游戏交互", labelEn: "Game UX", code: "Game", href: "/curated?tab=game-ux",
    accent: "#6d5ce8", textColor: "#ffffff", colorVar: "var(--v2-trend-1)",
    baseY: 114, phase: 1.4, freq: 3, tagX: 62, tagY: 33,
  },
  {
    label: "智能座舱", labelEn: "Smart cockpit", code: "HMI", href: "/curated?tab=hmi",
    accent: "#2338c9", textColor: "#ffffff", colorVar: "var(--v2-trend-2)",
    baseY: 176, phase: 2.55, freq: 2, tagX: 38, tagY: 51,
  },
  {
    label: "作品集方法", labelEn: "Portfolio craft", code: "Folio", href: "/curated?tab=portfolio",
    accent: "#efefe9", textColor: "#141414", colorVar: "var(--v2-trend-3)",
    baseY: 238, phase: 3.85, freq: 3, tagX: 70, tagY: 69,
  },
  {
    label: "模型与工具", labelEn: "Models and tools", code: "Models", href: "/models",
    accent: "#1f9d73", textColor: "#09130f", colorVar: "var(--v2-trend-4)",
    baseY: 298, phase: 5.0, freq: 4, tagX: 48, tagY: 86,
  },
] as const;

const LAST_RECORD = TREND_SERIES.length - 1;

// Equal end padding lets the first and last records snap to the same center line.
function centeredRecord(grid: HTMLDivElement) {
  const travel = grid.scrollWidth - grid.clientWidth;
  if (travel <= 0) return null;
  return Math.max(0, Math.min(LAST_RECORD, Math.round(grid.scrollLeft / travel * LAST_RECORD)));
}

export function V2ResourceShelf() {
  const { locale, t } = usePreferences();
  const gridRef = useRef<HTMLDivElement>(null);
  const running = usePlayback(gridRef);
  const [centered, setCentered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const currentIdx = centered ?? selected;
  const activeIdx = preview ?? currentIdx;

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const touch = window.matchMedia("(hover: none), (pointer: coarse)");
    const syncInput = () => setSelected(touch.matches ? 0 : null);
    const syncLayout = () => {
      setPreview(null);
      setCentered(centeredRecord(grid));
    };
    const observer = new ResizeObserver(syncLayout);
    observer.observe(grid);
    syncInput();
    syncLayout();
    touch.addEventListener("change", syncInput);
    return () => {
      observer.disconnect();
      touch.removeEventListener("change", syncInput);
    };
  }, []);

  function selectRecord(idx: number) {
    const grid = gridRef.current;
    if (!grid) return;
    if (centered !== null) {
      grid.scrollTo({ left: (grid.scrollWidth - grid.clientWidth) * idx / LAST_RECORD });
    } else {
      setSelected(idx);
    }
  }

  function highlight(idx: number | null) {
    if (centered === null) setPreview(idx);
    else if (idx !== null) selectRecord(idx);
  }

  return (
    <>
      <section id="docs" className="v2-section v2-resources" aria-labelledby="v2-docs-title">
        <div className="v2-section-inner">
          <V2Reveal>
            <header className="v2-resources__heading">
              <h2 id="v2-docs-title" className="v2-section-title">
                {locale === "zh" ? (
                  <>
                    <span className="v2-resources__clause">不断学习，</span>
                    <span className="v2-resources__clause">不断沉淀，</span>
                  </>
                ) : "I keep learning "}
                <span>{t("并坚持分享", "and sharing what I find")}</span>
              </h2>
              <Link href="/blog" className="v2-btn v2-btn--ghost v2-btn--lg v2-btn--capsule">
                <span>{t("查看全部", "View all")}</span>
                <span className="v2-btn__arrow" aria-hidden="true">→</span>
              </Link>
            </header>
          </V2Reveal>

          <div className="v2-resource-shelf">
            <span className="v2-card-mark v2-card-mark--tr" aria-hidden="true" />
            <span className="v2-card-mark v2-card-mark--bl" aria-hidden="true" />
            <div
              ref={gridRef}
              className="v2-resource-grid"
              data-has-active={activeIdx !== null}
              data-running={running}
              onScroll={(event) => setCentered(centeredRecord(event.currentTarget))}
            >
              {TREND_SERIES.map((col, idx) => (
                <article
                  key={col.code}
                  className={`v2-resource-card${activeIdx === idx ? " is-active" : ""}`}
                  style={{ "--pin-accent": col.accent } as React.CSSProperties}
                >
                  <Link
                    href={col.href}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse" && centered === null) setPreview(idx);
                    }}
                    onPointerLeave={() => setPreview(null)}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) highlight(idx);
                    }}
                    onBlur={() => setPreview(null)}
                  >
                    <VinylDisc label={col.code} accent={col.accent} textColor={col.textColor} />
                    <h3>{t(col.label, col.labelEn)}</h3>
                    {locale === "zh" && <span className="v2-resource-card__sub">{col.code}</span>}
                  </Link>
                  <span className="v2-resource-card__pin" aria-hidden="true" />
                </article>
              ))}
            </div>
            {currentIdx !== null && [-1, 1].map((step) => {
              const next = currentIdx + step;
              return (
                <button
                  key={step}
                  type="button"
                  className="v2-resource-shelf__step"
                  aria-label={step < 0 ? t("上一张唱片", "Previous record") : t("下一张唱片", "Next record")}
                  disabled={next < 0 || next > LAST_RECORD}
                  onClick={() => selectRecord(next)}
                >
                  <span aria-hidden="true">{step < 0 ? "←" : "→"}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="v2-section v2-content-trends" aria-label={t("内容主题脉络", "Explore topics")}>
        <div className="v2-section-inner">
          <V2TrendsChart activeIdx={activeIdx} centered={centered !== null} onHighlight={highlight} />
        </div>
      </section>
    </>
  );
}

function buildPeriodicWavePath(baseY: number, phase: number, freq: number): string {
  const points: string[] = [];
  const totalWidth = 2400;
  // Strictly integer harmonics of (2π * x / 1200) -> exact equality at x=0, 1200, 2400
  for (let x = 0; x <= totalWidth; x += 12) {
    const u = (x / 1200) * Math.PI * 2;
    const y =
      baseY +
      Math.sin(u * freq + phase) * 14 +
      Math.cos(u * (freq * 2) - phase * 0.7) * 7.5 +
      Math.sin(u * 5 + phase * 1.3) * 4;
    points.push(`${x === 0 ? "M" : "L"}${x},${y.toFixed(1)}`);
  }
  return points.join(" ");
}

function V2TrendsChart({
  activeIdx,
  centered,
  onHighlight,
}: {
  activeIdx: number | null;
  centered: boolean;
  onHighlight: (idx: number | null) => void;
}) {
  const { locale, t } = usePreferences();
  const containerRef = useRef<HTMLDivElement>(null);
  const running = usePlayback(containerRef);

  const paths = useMemo(
    () => TREND_SERIES.map((s) => buildPeriodicWavePath(s.baseY, s.phase, s.freq)),
    [],
  );

  const activeSeries = activeIdx !== null ? TREND_SERIES[activeIdx] : null;
  const activeColumn = centered ? 2 : activeIdx;
  const colCenterX = activeColumn === null ? null : (activeColumn * 2 + 1) * 10;
  const activeTracePath =
    activeSeries && colCenterX !== null
      ? (() => {
          const sx = (colCenterX / 100) * 1200;
          const tx = (activeSeries.tagX / 100) * 1200;
          const ty = (activeSeries.tagY / 100) * 350;
          const midY = Math.max(24, ty * 0.44);
          return `M${sx},0 L${sx},${midY.toFixed(1)} C${sx},${(midY + 26).toFixed(1)} ${tx},${(midY - 6).toFixed(1)} ${tx},${ty.toFixed(1)}`;
        })()
      : null;

  return (
    <div
      ref={containerRef}
      className="v2-trends"
      data-running={running ? "true" : "false"}
      data-has-active={activeIdx !== null ? "true" : "false"}
    >
      <svg viewBox="0 0 1200 350" preserveAspectRatio="none" focusable="false" aria-hidden="true">
        {/* Whisper-light dotted cadence guides & 5-column alignment pins */}
        <g className="v2-trends__guides">
          {TREND_SERIES.map((s) => (
            <line
              key={`guide-h-${s.code}`}
              x1="0"
              y1={s.baseY}
              x2="1200"
              y2={s.baseY}
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {[120, 360, 600, 840, 1080].map((vx, i) => (
            <line
              key={`guide-v-${vx}`}
              x1={vx}
              y1="0"
              x2={vx}
              y2="350"
              vectorEffect="non-scaling-stroke"
              className={activeColumn === i ? "is-col-active" : undefined}
            />
          ))}
        </g>

        {/* Interactive vinyl-column-to-wave convergence connector line */}
        {activeSeries && activeTracePath && (
          <path
            d={activeTracePath}
            className="v2-trends__connector"
            vectorEffect="non-scaling-stroke"
            style={{ "--trend-color": activeSeries.colorVar } as React.CSSProperties}
          />
        )}

        {TREND_SERIES.map((s, idx) => (
          <g
            key={s.code}
            className={`v2-trends__signal${activeIdx === idx ? " is-active" : ""}`}
            style={{ "--trend-color": s.colorVar } as React.CSSProperties}
          >
            <path d={paths[idx]} />
            <path d={paths[idx]} className="v2-trends__signal-trace" />
          </g>
        ))}
      </svg>

      {/* Circular anchor pin at the top edge aligned under the active vinyl column */}
      {activeSeries && colCenterX !== null && (
        <span
          className="v2-trends__pin"
          aria-hidden="true"
          style={
            {
              "--trend-color": activeSeries.colorVar,
              left: `${colCenterX}%`,
            } as React.CSSProperties
          }
        />
      )}

      {TREND_SERIES.map((s, idx) => (
        <Link
          key={s.code}
          href={s.href}
          aria-label={t(s.label, s.labelEn)}
          className={`v2-trends__tag${activeIdx === idx ? " is-active" : ""}`}
          style={
            {
              "--trend-color": s.colorVar,
              left: `${s.tagX}%`,
              top: `${s.tagY}%`,
            } as React.CSSProperties
          }
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") onHighlight(idx);
          }}
          onPointerLeave={() => onHighlight(null)}
          onFocus={(event) => {
            if (event.currentTarget.matches(":focus-visible")) onHighlight(idx);
          }}
          onBlur={() => onHighlight(null)}
        >
          <i aria-hidden="true" />
          {locale === "en" ? <span>{s.labelEn}</span> : !s.label.startsWith(s.code) && <span>{s.code}</span>}
          {locale === "zh" && <em className="v2-trends__tag-sub">{s.label}</em>}
        </Link>
      ))}
    </div>
  );
}

/* ============================================================
   4. Odometer Rolling Number Stat (Reduced-Motion Safe)
   ============================================================ */

export function RollingNumber({ value }: { value: string }) {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setRevealed(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const chars = [...value];
  let digitIdx = 0;

  return (
    <strong ref={ref} className="v2-rolling-number">
      <span className="v2-sr-only">{value}</span>
      <span className="v2-rolling-number__visual" aria-hidden="true">
        {chars.map((ch, idx) => {
          if (ch >= "0" && ch <= "9") {
            const target = parseInt(ch, 10);
            const delay = digitIdx * 100;
            digitIdx += 1;
            const steps = Array.from({ length: target + 1 }, (_, n) => n);
            return (
              <span
                key={idx}
                className="v2-rolling-number__digit"
                style={
                  {
                    "--digit-position": revealed ? target : 0,
                    "--roll-delay": `${delay}ms`,
                    "--roll-duration": "980ms",
                  } as React.CSSProperties
                }
              >
                <span className="v2-rolling-number__track">
                  {steps.map((n) => (
                    <span key={n}>{n}</span>
                  ))}
                </span>
              </span>
            );
          }
          return (
            <span key={idx} className="v2-rolling-number__static">
              {ch}
            </span>
          );
        })}
      </span>
    </strong>
  );
}
