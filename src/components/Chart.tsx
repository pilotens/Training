import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { formatDateShort } from '../lib/format';

/** Validerade seriefärger för mörk bakgrund (färgblindsäkra mot varandra). */
export const SERIES_COLORS = ['#338ced', '#e76624'] as const;
const RECORD_COLOR = '#f5b83d';
const GRID = '#2a2f37';
const TEXT_MUTED = '#9ba2ac';
const SURFACE = '#171a1f';

export interface ChartSeries {
  name: string;
  color: string;
  values: (number | null)[];
  /** true där ett nytt rekord sattes. */
  records: boolean[];
}

interface Props {
  /** Tidpunkter, äldst först. Samma längd som varje series values. */
  xs: number[];
  series: ChartSeries[];
  formatY: (v: number) => string;
  /** Lägre värde = bättre och ritas högre upp (t.ex. tempo). */
  invert?: boolean;
  /** Möjliga avstånd mellan y-axelns linjer. */
  ySteps?: number[];
  height?: number;
  /** Värdetext för vald punkt (datumet skrivs av grafen). */
  readout?: (index: number) => ComponentChildren;
}

const M = { top: 14, right: 16, bottom: 26, left: 48 };
/** Luft mellan y-axelns siffror och första/sista punkten. */
const PAD_X = 14;

function niceStep(range: number, target: number, steps?: number[]): number {
  const raw = range / target;
  if (steps) return steps.find((s) => s >= raw) ?? steps[steps.length - 1];
  const pow = 10 ** Math.floor(Math.log10(raw || 1));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * pow >= raw) return m * pow;
  return 10 * pow;
}

export function Chart({ xs, series, formatY, invert, ySteps, height = 220, readout }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  const [sel, setSel] = useState<number>(xs.length - 1);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(Math.max(200, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => setSel(xs.length - 1), [xs.length]);

  const all = series.flatMap((s) => s.values).filter((v): v is number => v !== null && Number.isFinite(v));
  if (xs.length === 0 || all.length === 0) return <div class="empty">Ingen data än.</div>;

  // --- Skalor ---
  let lo = Math.min(...all);
  let hi = Math.max(...all);
  if (hi - lo < 1e-9) {
    const pad = Math.max(1, Math.abs(hi) * 0.1);
    lo -= pad;
    hi += pad;
  }
  const step = niceStep(hi - lo, 4, ySteps);
  const y0 = Math.floor(lo / step) * step;
  const y1 = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let v = y0; v <= y1 + step / 1000; v += step) ticks.push(Math.round(v * 1000) / 1000);

  let x0 = xs[0];
  let x1 = xs[xs.length - 1];
  if (x1 - x0 < 1) {
    x0 -= 86400000;
    x1 += 86400000;
  }
  const H = height;
  const W = width;
  const pw = W - M.left - M.right;
  const ph = H - M.top - M.bottom;
  const sx = (x: number) => M.left + PAD_X + ((x - x0) / (x1 - x0)) * (pw - 2 * PAD_X);
  const sy = (v: number) => {
    const t = (v - y0) / (y1 - y0 || 1);
    return invert ? M.top + t * ph : M.top + (1 - t) * ph;
  };

  // --- Datumetiketter: första, mitten och sista ---
  const xLabels = xs.length === 1 ? [xs[0]] : [x0, (x0 + x1) / 2, x1];

  // --- Val av punkt (tryck eller dra i grafen) ---
  const pick = (clientX: number) => {
    const rect = wrap.current?.getBoundingClientRect();
    if (!rect) return;
    const px = clientX - rect.left;
    let best = 0;
    let bestD = Infinity;
    xs.forEach((x, i) => {
      const d = Math.abs(sx(x) - px);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setSel(best);
  };

  const selIdx = Math.min(sel, xs.length - 1);
  // Personbästa = senaste gången ett nytt rekord sattes (vid lika gäller första tillfället).
  const pbIndex = series.map((s) => s.records.lastIndexOf(true));
  const anyPb = pbIndex.some((i) => i >= 0);
  const selIsRecord = series.some((s) => s.records[selIdx]);
  // Vid många pass visas bara linjen, vald punkt och personbästa.
  const showDots = xs.length < 2 || (pw - 2 * PAD_X) / (xs.length - 1) >= 10;

  return (
    <div class="chart">
      {(series.length > 1 || anyPb) && (
        <div class="chart-legend">
          {series.length > 1 &&
            series.map((s) => (
              <span key={s.name}>
                <i style={{ background: s.color }} />
                {s.name}
              </span>
            ))}
          {anyPb && (
            <span>
              <svg width="14" height="14" aria-hidden="true">
                <circle cx="7" cy="7" r="5" fill="none" stroke={RECORD_COLOR} stroke-width="2" />
              </svg>
              Personbästa
            </span>
          )}
        </div>
      )}

      <div class="chart-readout">
        <div class="date">
          {formatDateShort(xs[selIdx])}
          {selIsRecord && <span class="star"> · ★ nytt rekord</span>}
        </div>
        <div class="vals">
          {readout
            ? readout(selIdx)
            : series
                .map((s) => {
                  const v = s.values[selIdx];
                  return `${series.length > 1 ? `${s.name} ` : ''}${v === null ? '–' : formatY(v)}`;
                })
                .join(' · ')}
        </div>
      </div>

      <div
        ref={wrap}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerMove={(e) => {
          if (e.buttons || e.pointerType === 'touch') pick(e.clientX);
        }}
      >
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Utvecklingsgraf">
          {/* Rutnät och y-axel */}
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={W - M.right} y1={sy(t)} y2={sy(t)} stroke={GRID} stroke-width="1" />
              <text x={M.left - 8} y={sy(t) + 4} fill={TEXT_MUTED} font-size="12" text-anchor="end">
                {formatY(t)}
              </text>
            </g>
          ))}
          {xLabels.map((x, i) => (
            <text
              key={i}
              x={sx(x)}
              y={H - 6}
              fill={TEXT_MUTED}
              font-size="12"
              text-anchor={xLabels.length === 1 ? 'middle' : i === 0 ? 'start' : i === xLabels.length - 1 ? 'end' : 'middle'}
            >
              {formatDateShort(x)}
            </text>
          ))}

          {/* Markeringslinje för vald punkt */}
          <line
            x1={sx(xs[selIdx])}
            x2={sx(xs[selIdx])}
            y1={M.top}
            y2={M.top + ph}
            stroke={TEXT_MUTED}
            stroke-width="1"
            opacity="0.6"
          />

          {/* Linjer */}
          {series.map((s) => {
            const pts = s.values
              .map((v, i) => (v === null ? null : `${sx(xs[i]).toFixed(1)},${sy(v).toFixed(1)}`))
              .filter(Boolean);
            return pts.length > 1 ? (
              <polyline
                key={s.name}
                points={pts.join(' ')}
                fill="none"
                stroke={s.color}
                stroke-width="2"
                stroke-linejoin="round"
                stroke-linecap="round"
              />
            ) : null;
          })}

          {/* Punkter; personbästa får en guldring */}
          {series.map((s, si) =>
            s.values.map((v, i) => {
              if (v === null) return null;
              const isPb = i === pbIndex[si];
              const isSel = i === selIdx;
              if (!showDots && !isPb && !isSel && !(s.values.length === 1)) return null;
              return (
                <g key={`${s.name}-${i}`}>
                  {isPb && <circle cx={sx(xs[i])} cy={sy(v)} r={9} fill={SURFACE} stroke={RECORD_COLOR} stroke-width="2.5" />}
                  <circle
                    cx={sx(xs[i])}
                    cy={sy(v)}
                    r={isSel ? 5.5 : 4}
                    fill={s.color}
                    stroke={SURFACE}
                    stroke-width="2"
                  />
                </g>
              );
            }),
          )}
        </svg>
      </div>
    </div>
  );
}
