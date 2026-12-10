// Small SVG chart kit that stands in for recharts in the browser demos:
// responsive, dark-themed, with gridlines, axes and a hover tooltip.
import { area, curveMonotoneX, line } from "d3-shape";
import { useEffect, useRef, useState, type ReactNode } from "react";

export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

export function niceStep(v: number) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * p >= v) return m * p;
  return 10 * p;
}

const AXIS = "#71717a";
const GRID = "#27272a";

export interface Series { key: string; color: string; label?: string }

export function Tooltip({ x, y, width, children }: { x: number; y: number; width: number; children: ReactNode }) {
  const left = Math.min(Math.max(x + 12, 4), width - 150);
  return (
    <div style={{ position: "absolute", left, top: Math.max(0, y - 10), pointerEvents: "none", background: "#18181b", border: "1px solid #3f3f46", borderRadius: 8, padding: "6px 10px", fontSize: 12, color: "#e4e4e7", whiteSpace: "nowrap", zIndex: 5 }}>
      {children}
    </div>
  );
}

/** Stacked (or overlaid) area chart over category labels. */
export function AreaChartBox<T extends Record<string, number | string>>({
  data, xKey, series, height, stacked = true, yUnit = "", xTickEvery = 10, yFmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1)), yMax,
  refLines = [], gradientOpacity = 0.45,
}: {
  data: T[]; xKey: keyof T; series: Series[]; height: number; stacked?: boolean; yUnit?: string; xTickEvery?: number;
  yFmt?: (v: number) => string; yMax?: number; refLines?: { y: number; color: string; label?: string }[]; gradientOpacity?: number;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { l: 34, r: 6, t: 6, b: 18 };
  const iw = Math.max(10, width - m.l - m.r), ih = height - m.t - m.b;
  const n = data.length;
  const totals = data.map((d) => (stacked ? series.reduce((a, s) => a + Number(d[s.key] || 0), 0) : Math.max(...series.map((s) => Number(d[s.key] || 0)))));
  const raw = yMax ?? Math.max(1, ...totals, ...refLines.map((r) => r.y));
  const step = niceStep(raw / 4);
  const top = yMax ?? Math.ceil(raw / step) * step;
  const x = (i: number) => m.l + (n <= 1 ? 0 : (i / (n - 1)) * iw);
  const y = (v: number) => m.t + ih - (v / top) * ih;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).filter((t) => t <= top + 1e-9);
  const base = data.map(() => 0);
  const gid = useRef(`g${Math.random().toString(36).slice(2, 8)}`).current;
  return (
    <div ref={ref} style={{ position: "relative", height }} onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const i = Math.round(((e.clientX - r.left - m.l) / iw) * (n - 1));
        setHover(n ? Math.max(0, Math.min(n - 1, i)) : null);
      }}>
      {width > 0 && (
        <svg width={width} height={height}>
          <defs>
            {series.map((s) => (
              <linearGradient key={s.key} id={`${gid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color} stopOpacity={gradientOpacity} />
                <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={m.l + iw} y1={y(t)} y2={y(t)} stroke={GRID} strokeDasharray="3 3" />
              <text x={m.l - 6} y={y(t) + 3} fill={AXIS} fontSize={10} textAnchor="end">{yFmt(t)}{yUnit}</text>
            </g>
          ))}
          {data.map((d, i) => (i % xTickEvery === 0 ? <text key={i} x={x(i)} y={height - 4} fill={AXIS} fontSize={10} textAnchor="middle">{String(d[xKey])}</text> : null))}
          {series.map((s) => {
            const lower = [...base];
            const upper = data.map((d, i) => (stacked ? base[i] + Number(d[s.key] || 0) : Number(d[s.key] || 0)));
            if (stacked) upper.forEach((v, i) => (base[i] = v));
            const pts = data.map((_, i) => i);
            const a = area<number>().x((i) => x(i)).y0((i) => y(stacked ? lower[i] : 0)).y1((i) => y(upper[i])).curve(curveMonotoneX)(pts) ?? "";
            const ln = line<number>().x((i) => x(i)).y((i) => y(upper[i])).curve(curveMonotoneX)(pts) ?? "";
            return (
              <g key={s.key}>
                <path d={a} fill={`url(#${gid}-${s.key})`} />
                <path d={ln} fill="none" stroke={s.color} strokeWidth={1.5} />
              </g>
            );
          })}
          {refLines.map((r) => (
            <g key={r.y}>
              <line x1={m.l} x2={m.l + iw} y1={y(r.y)} y2={y(r.y)} stroke={r.color} strokeDasharray="4 4" />
              {r.label && <text x={m.l + iw - 2} y={y(r.y) - 4} fill={r.color} fontSize={10} textAnchor="end">{r.label}</text>}
            </g>
          ))}
          {hover != null && <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} stroke="#52525b" />}
        </svg>
      )}
      {hover != null && data[hover] && (
        <Tooltip x={x(hover)} y={m.t} width={width}>
          <div style={{ color: "#a1a1aa", marginBottom: 2 }}>{String(data[hover][xKey])}</div>
          {series.map((s) => (
            <div key={s.key} style={{ color: s.color }}>{s.label ?? s.key}: {yFmt(Number(data[hover][s.key] || 0))}{yUnit}</div>
          ))}
        </Tooltip>
      )}
    </div>
  );
}

/** Vertical bar chart with one colour per bar. */
export function BarChartBox({ bars, height, sqrt = false, labelFmt }: { bars: { label: string; value: number; color: string }[]; height: number; sqrt?: boolean; labelFmt?: (l: string) => string }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { l: 34, r: 6, t: 6, b: 18 };
  const iw = Math.max(10, width - m.l - m.r), ih = height - m.t - m.b;
  const top = niceMax(Math.max(1, ...bars.map((b) => b.value)));
  const f = (v: number) => (sqrt ? Math.sqrt(v) / Math.sqrt(top) : v / top);
  const y = (v: number) => m.t + ih - f(v) * ih;
  const bw = iw / Math.max(1, bars.length);
  const sig1 = (v: number) => { if (v <= 0) return 0; const p = 10 ** Math.floor(Math.log10(v)); return Math.round(v / p) * p; };
  const ticks = sqrt ? [...new Set([0, sig1(top / 10), sig1(top / 3), top])] : [0, top / 4, top / 2, (3 * top) / 4, top];
  return (
    <div ref={ref} style={{ position: "relative", height }} onMouseLeave={() => setHover(null)}>
      {width > 0 && (
        <svg width={width} height={height}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={m.l + iw} y1={y(t)} y2={y(t)} stroke={GRID} strokeDasharray="3 3" />
              <text x={m.l - 6} y={y(t) + 3} fill={AXIS} fontSize={10} textAnchor="end">{Math.round(t)}</text>
            </g>
          ))}
          {bars.map((b, i) => {
            const h = m.t + ih - y(b.value);
            const bx = m.l + i * bw + bw * 0.14;
            return (
              <g key={i} onMouseEnter={() => setHover(i)}>
                <rect x={m.l + i * bw} y={m.t} width={bw} height={ih} fill={hover === i ? "rgba(255,255,255,0.03)" : "transparent"} />
                {b.value > 0 && <path d={`M${bx},${m.t + ih} v${-Math.max(0, h - 3)} q0,-3 3,-3 h${bw * 0.72 - 6} q3,0 3,3 v${Math.max(0, h - 3)} z`} fill={b.color} fillOpacity={0.85} />}
                <text x={m.l + i * bw + bw / 2} y={height - 4} fill={AXIS} fontSize={10} textAnchor="middle">{b.label}</text>
              </g>
            );
          })}
        </svg>
      )}
      {hover != null && (
        <Tooltip x={m.l + hover * bw + bw / 2} y={m.t} width={width}>
          <div style={{ color: "#a1a1aa" }}>{labelFmt ? labelFmt(bars[hover].label) : bars[hover].label}</div>
          <div>count: {bars[hover].value}</div>
        </Tooltip>
      )}
    </div>
  );
}

export function Legend({ series }: { series: Series[] }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 14, fontSize: 12, paddingTop: 4, flexWrap: "wrap" }}>
      {series.map((s) => (
        <span key={s.key} style={{ display: "inline-flex", alignItems: "center", gap: 6, color: s.color }}>
          <span style={{ width: 14, height: 2, background: s.color, display: "inline-block" }} />
          {s.label ?? s.key}
        </span>
      ))}
    </div>
  );
}

/** Multi-line chart; null values become gaps (lost probes). */
export function LineChartBox<T extends Record<string, unknown>>({
  data, xKey, series, height, yFmt = (v: number) => String(Math.round(v)), refLines = [], tipFmt = (v: number) => v.toFixed(1),
}: {
  data: T[]; xKey: keyof T; series: Series[]; height: number; yFmt?: (v: number) => string;
  refLines?: { y: number; color: string }[]; tipFmt?: (v: number) => string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const m = { l: 44, r: 12, t: 6, b: 20 };
  const iw = Math.max(10, width - m.l - m.r), ih = height - m.t - m.b;
  const n = data.length;
  const vals = data.flatMap((d) => series.map((s) => d[s.key]).filter((v): v is number => typeof v === "number"));
  const raw = Math.max(1, ...vals);
  const step = niceStep(raw / 4);
  const top = Math.ceil(raw / step) * step;
  const x = (i: number) => m.l + (n <= 1 ? 0 : (i / (n - 1)) * iw);
  const y = (v: number) => m.t + ih - (Math.min(v, top) / top) * ih;
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(iw / 70))));
  return (
    <div ref={ref} style={{ position: "relative", height }} onMouseLeave={() => setHover(null)}
      onMouseMove={(e) => {
        const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
        const i = Math.round(((e.clientX - r.left - m.l) / iw) * (n - 1));
        setHover(n ? Math.max(0, Math.min(n - 1, i)) : null);
      }}>
      {width > 0 && (
        <svg width={width} height={height}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={m.l} x2={m.l + iw} y1={y(t)} y2={y(t)} stroke="#1e293b" strokeDasharray="3 3" />
              <text x={m.l - 8} y={y(t) + 4} fill="#64748b" fontSize={11} textAnchor="end">{yFmt(t)}</text>
            </g>
          ))}
          {data.map((d, i) => (i % every === 0 ? <text key={i} x={x(i)} y={height - 4} fill="#64748b" fontSize={11} textAnchor="middle">{String(d[xKey])}</text> : null))}
          {refLines.filter((r) => r.y <= top).map((r) => <line key={r.y} x1={m.l} x2={m.l + iw} y1={y(r.y)} y2={y(r.y)} stroke={r.color} strokeOpacity={0.35} strokeDasharray="4 4" />)}
          {series.map((s) => {
            const d = line<number>().defined((i) => typeof data[i][s.key] === "number").x((i) => x(i)).y((i) => y(data[i][s.key] as number)).curve(curveMonotoneX)(data.map((_, i) => i)) ?? "";
            return <path key={s.key} d={d} fill="none" stroke={s.color} strokeWidth={2} />;
          })}
          {hover != null && <line x1={x(hover)} x2={x(hover)} y1={m.t} y2={m.t + ih} stroke="#475569" />}
        </svg>
      )}
      {hover != null && data[hover] && (
        <Tooltip x={x(hover)} y={m.t} width={width}>
          <div style={{ color: "#94a3b8", marginBottom: 2 }}>{String(data[hover][xKey])}</div>
          {series.map((s) => {
            const v = data[hover][s.key];
            return <div key={s.key} style={{ color: s.color, fontFamily: "ui-monospace, monospace" }}>{s.label ?? s.key}: {typeof v === "number" ? tipFmt(v) : "lost"}</div>;
          })}
        </Tooltip>
      )}
    </div>
  );
}
