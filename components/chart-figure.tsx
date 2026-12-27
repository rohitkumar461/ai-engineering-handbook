"use client";

import { useMemo, useState } from "react";
import type { ChartSpec, SeriesPoint } from "@/lib/charts";
import { toneHex } from "@/lib/charts";
import type { Tone } from "@/lib/types";

const VB_W = 720;
const VB_H = 380;
const M = { top: 26, right: 22, bottom: 64, left: 52 };

function fmt(n: number) {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(2).replace(/\.?0+$/, "");
}

function wrap(label: string, max = 12): string[] {
  if (label.length <= max) return [label];
  const words = label.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + " " + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 3);
}

function Grid({ y, w, ticks, max, format }: { y: (v: number) => number; w: number; ticks: number[]; max: number; format?: (v: number) => string }) {
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="1" strokeDasharray={t === 0 ? undefined : "2 4"} />
          <text x={M.left - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--ink-3)">
            {format ? format(t) : fmt(t)}
          </text>
        </g>
      ))}
    </g>
  );
}

function Legend({ items }: { items: { label: string; color: string }[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5 px-1">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5 text-[11.5px] text-ink2">
          <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: it.color }} />
          {it.label}
        </span>
      ))}
    </div>
  );
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const pow = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / pow;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * pow;
}

function ticksFor(max: number, count = 4) {
  const out: number[] = [];
  for (let i = 0; i <= count; i++) out.push((max / count) * i);
  return out;
}

/* ---------------- BAR ---------------- */
function BarChart({ spec }: { spec: Extract<ChartSpec, { type: "bar" }> }) {
  const [hover, setHover] = useState<{ label: string; series: string; value: number; note?: string } | null>(null);
  const labels = useMemo(() => {
    const set = new Set<string>();
    spec.series.forEach((s) => s.points.forEach((p) => set.add(p.label)));
    return [...set];
  }, [spec]);

  const stacked = Boolean(spec.stacked);
  const rawMax = useMemo(() => {
    if (stacked) return Math.max(...labels.map((l) => spec.series.reduce((sum, s) => sum + (s.points.find((p) => p.label === l)?.value ?? 0), 0)));
    return Math.max(...spec.series.flatMap((s) => s.points.map((p) => p.value)));
  }, [spec, labels, stacked]);
  const max = spec.max ?? niceMax(rawMax * 1.1);
  const innerW = VB_W - M.left - M.right;
  const innerH = VB_H - M.top - M.bottom;
  const y = (v: number) => M.top + innerH - (v / max) * innerH;
  const band = innerW / labels.length;
  const groupPad = stacked ? band * 0.28 : band * 0.2;
  const barW = stacked ? (band - groupPad * 2) / 1 : (band - groupPad * 2) / spec.series.length;

  return (
    <div>
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full" role="img" aria-label={`${spec.title}. ${spec.subtitle ?? ""}`}>
        <Grid y={y} w={VB_W} ticks={ticksFor(max, 4)} max={max} />
        {labels.map((label, i) => {
          const bx = M.left + i * band + groupPad;
          let stackY = 0;
          return (
            <g key={label}>
              {spec.series.map((s, si) => {
                const p = s.points.find((pt) => pt.label === label);
                if (!p) return null;
                const h = Math.max(0, (p.value / max) * innerH);
                const x = stacked ? bx : bx + si * barW;
                const yy = stacked ? y(stackY + p.value) : y(p.value);
                const w = stacked ? barW : Math.max(2, barW - 3);
                stackY += p.value;
                const color = toneHex[s.tone];
                return (
                  <rect
                    key={s.name}
                    x={x}
                    y={yy}
                    width={w}
                    height={h}
                    rx={Math.min(5, w / 2)}
                    fill={color}
                    opacity={hover && !(hover.label === label && hover.series === s.name) ? 0.55 : 0.92}
                    onMouseEnter={() => setHover({ label, series: s.name, value: p.value, note: p.note })}
                    onMouseLeave={() => setHover(null)}
                    style={{ cursor: "default", transition: "opacity .15s" }}
                  />
                );
              })}
              {wrap(label, 14).map((line, li, arr) => (
                <text
                  key={li}
                  x={M.left + i * band + band / 2}
                  y={VB_H - M.bottom + 18 + li * 12}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="var(--ink-2)"
                >
                  {line}
                </text>
              ))}
              {spec.series.length === 1 && spec.series[0].points.find((pt) => pt.label === label) && (
                <text
                  x={M.left + i * band + band / 2}
                  y={y(spec.series[0].points.find((pt) => pt.label === label)!.value) - 5}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fill="var(--ink-2)"
                >
                  {fmt(spec.series[0].points.find((pt) => pt.label === label)!.value)}
                </text>
              )}
            </g>
          );
        })}
        <line x1={M.left} x2={VB_W - M.right} y1={y(0)} y2={y(0)} stroke="var(--line-2)" />
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <Legend items={spec.series.map((s) => ({ label: s.name, color: toneHex[s.tone] }))} />
        <div className="min-h-[18px] font-mono text-[11px] text-ink2">
          {hover ? (
            <span>
              <span className="text-ink">{hover.label}</span> · {hover.series}: <span className="text-ink">{fmt(hover.value)}{spec.unit ? ` ${spec.unit}` : ""}</span>
              {hover.note ? <span className="text-ink3"> — {hover.note}</span> : null}
            </span>
          ) : (
            <span className="text-ink3">Hover a bar for detail</span>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- LINE ---------------- */
function LineChart({ spec }: { spec: Extract<ChartSpec, { type: "line" }> }) {
  const [hover, setHover] = useState<number | null>(null);
  const rawMax = Math.max(...spec.series.flatMap((s) => s.values));
  const max = spec.yMax ?? niceMax(rawMax * 1.1);
  const innerW = VB_W - M.left - M.right;
  const innerH = VB_H - M.top - M.bottom;
  const n = spec.xLabels.length;
  const x = (i: number) => M.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
  const y = (v: number) => M.top + innerH - (v / max) * innerH;

  return (
    <div>
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full" role="img" aria-label={`${spec.title}. ${spec.subtitle ?? ""}`}>
        {(spec.bands ?? []).map((b) => (
          <g key={b.label}>
            <rect x={M.left} y={y(b.to)} width={innerW} height={Math.max(0, y(b.from) - y(b.to))} fill={toneHex[b.tone]} opacity="0.07" />
          </g>
        ))}
        <Grid y={y} w={VB_W} ticks={ticksFor(max, 4)} max={max} />
        {spec.xLabels.map((l, i) => (
          <text key={l} x={x(i)} y={VB_H - M.bottom + 18} textAnchor="middle" fontSize="10.5" fontFamily="var(--font-mono)" fill="var(--ink-3)">
            {l}
          </text>
        ))}
        {hover !== null && (
          <line x1={x(hover)} x2={x(hover)} y1={M.top} y2={VB_H - M.bottom} stroke="var(--line-2)" strokeDasharray="3 3" />
        )}
        {spec.series.map((s) => {
          const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
          const color = toneHex[s.tone];
          return (
            <g key={s.name}>
              <polyline points={pts} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
              {s.values.map((v, i) => (
                <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
                  <circle cx={x(i)} cy={y(v)} r={hover === i ? 5 : 3.2} fill="var(--surface)" stroke={color} strokeWidth="2.2" />
                  <rect x={x(i) - innerW / (n * 2)} y={M.top} width={innerW / n} height={innerH} fill="transparent" />
                </g>
              ))}
            </g>
          );
        })}
        {hover !== null && (
          <g>
            <rect
              x={Math.min(Math.max(x(hover) - 62, M.left), VB_W - M.right - 124)}
              y={M.top + 4}
              width="124"
              height={18 + spec.series.length * 15}
              rx="8"
              fill="var(--surface)"
              stroke="var(--line-2)"
            />
            <text x={Math.min(Math.max(x(hover) - 52, M.left + 10), VB_W - M.right - 114)} y={M.top + 18} fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-3)">
              {spec.xLabels[hover]}
            </text>
            {spec.series.map((s, si) => (
              <text key={s.name} x={Math.min(Math.max(x(hover) - 52, M.left + 10), VB_W - M.right - 114)} y={M.top + 32 + si * 15} fontSize="10.5" fill="var(--ink)">
                {s.name}: {fmt(s.values[hover])}
                {spec.unit ? ` ${spec.unit}` : ""}
              </text>
            ))}
          </g>
        )}
        <line x1={M.left} x2={VB_W - M.right} y1={y(0)} y2={y(0)} stroke="var(--line-2)" />
      </svg>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <Legend items={spec.series.map((s) => ({ label: s.name, color: toneHex[s.tone] }))} />
        {spec.bands?.map((b) => (
          <span key={b.label} className="inline-flex items-center gap-1.5 text-[11px] text-ink3">
            <span className="inline-block h-2.5 w-2.5 rounded-sm opacity-30" style={{ background: toneHex[b.tone] }} />
            {b.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------------- DONUT ---------------- */
function DonutChart({ spec }: { spec: Extract<ChartSpec, { type: "donut" }> }) {
  const [hover, setHover] = useState<number | null>(null);
  const total = spec.segments.reduce((n, s) => n + s.value, 0);
  const cx = 190;
  const cy = 185;
  const r = 112;
  const stroke = 38;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const arcs = spec.segments.map((s) => {
    const frac = s.value / total;
    const arc = { ...s, frac, dash: frac * circ, start: offset };
    offset += frac * circ;
    return arc;
  });

  return (
    <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,320px)_1fr]">
      <svg viewBox="0 0 380 370" className="mx-auto block h-auto w-full max-w-[330px]" role="img" aria-label={`${spec.title}. ${spec.subtitle ?? ""}`}>
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          {arcs.map((a, i) => (
            <circle
              key={a.label}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={toneHex[a.tone]}
              strokeWidth={hover === i ? stroke + 7 : stroke}
              strokeDasharray={`${a.dash} ${circ - a.dash}`}
              strokeDashoffset={-a.start}
              opacity={hover !== null && hover !== i ? 0.4 : 1}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              style={{ transition: "opacity .15s, stroke-width .15s", cursor: "default" }}
            />
          ))}
        </g>
        <text x={cx} y={cy - 6} textAnchor="middle" fontSize="40" fontFamily="var(--font-serif)" fontWeight="500" fill="var(--ink)">
          {spec.centerValue}
        </text>
        <text x={cx} y={cy + 20} textAnchor="middle" fontSize="11.5" fill="var(--ink-2)">
          {spec.centerLabel}
        </text>
      </svg>
      <div className="space-y-2">
        {spec.segments.map((s, i) => (
          <div
            key={s.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className={`flex items-start gap-3 rounded-lg px-2 py-1.5 transition-colors ${hover === i ? "bg-surface2" : ""}`}
          >
            <span className="mt-1 inline-block h-3 w-3 shrink-0 rounded-sm" style={{ background: toneHex[s.tone] }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-[13px] font-semibold text-ink">{s.label}</span>
                <span className="font-mono text-[12px] text-ink2">{s.value}%</span>
              </div>
              {s.note && <div className="text-[11.5px] leading-snug text-ink3">{s.note}</div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- FUNNEL ---------------- */
function FunnelChart({ spec }: { spec: Extract<ChartSpec, { type: "funnel" }> }) {
  const max = Math.max(...spec.steps.map((s) => s.value));
  return (
    <div className="space-y-2.5">
      {spec.steps.map((s, i) => {
        const pct = (s.value / max) * 100;
        return (
          <div key={s.label} className="flex items-center gap-3">
            <div className="w-6 shrink-0 text-right font-mono text-[11px] text-ink3">{String(i + 1).padStart(2, "0")}</div>
            <div className="relative h-14 flex-1 overflow-hidden rounded-lg border border-line bg-surface2">
              <div
                className="absolute inset-y-0 left-0 rounded-r-md"
                style={{ width: `${Math.max(pct, 8)}%`, background: toneHex[s.tone], opacity: 0.86 }}
              />
              <div className="relative flex h-full items-center justify-between gap-3 px-3">
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-ink">{s.label}</div>
                  {s.note && <div className="truncate text-[11px] text-ink2">{s.note}</div>}
                </div>
                <div className="shrink-0 font-mono text-[12.5px] font-semibold text-ink">{fmt(s.value)}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- SCATTER ---------------- */
function ScatterChart({ spec }: { spec: Extract<ChartSpec, { type: "scatter" }> }) {
  const [hover, setHover] = useState<number | null>(null);
  const xMax = spec.xMax ?? 10;
  const yMax = spec.yMax ?? 10;
  const innerW = VB_W - M.left - M.right;
  const innerH = VB_H - M.top - M.bottom;
  const x = (v: number) => M.left + (v / xMax) * innerW;
  const y = (v: number) => M.top + innerH - (v / yMax) * innerH;
  const ticks = [0, 2, 4, 6, 8, 10].filter((t) => t <= Math.max(xMax, yMax));

  return (
    <div>
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full" role="img" aria-label={`${spec.title}. ${spec.subtitle ?? ""}`}>
        {spec.zones?.map((z) => (
          <g key={z.label}>
            <rect
              x={x(z.x * xMax - 2.2)}
              y={y(z.y * yMax + 1.6)}
              width={(innerW / 3) * 0.86}
              height={(innerH / 3) * 0.78}
              rx="10"
              fill={toneHex[z.tone]}
              opacity="0.07"
            />
            <text x={x(z.x * xMax - 2.2) + 8} y={y(z.y * yMax + 1.6) + 15} fontSize="10" fontFamily="var(--font-mono)" fill={toneHex[z.tone]}>
              {z.label}
            </text>
          </g>
        ))}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={M.top} y2={VB_H - M.bottom} stroke="var(--line)" strokeDasharray="2 4" />
            <line x1={M.left} x2={VB_W - M.right} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeDasharray="2 4" />
            <text x={x(t)} y={VB_H - M.bottom + 16} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-3)">{t}</text>
            <text x={M.left - 8} y={y(t) + 3.5} textAnchor="end" fontSize="10" fontFamily="var(--font-mono)" fill="var(--ink-3)">{t}</text>
          </g>
        ))}
        <line x1={x(0)} y1={y(0)} x2={x(xMax)} y2={y(0)} stroke="var(--line-2)" />
        <line x1={x(0)} y1={y(0)} x2={x(0)} y2={y(yMax)} stroke="var(--line-2)" />
        <text x={M.left + innerW / 2} y={VB_H - 8} textAnchor="middle" fontSize="10.5" fill="var(--ink-2)">{spec.xLabel}</text>
        <text x={14} y={M.top + innerH / 2} textAnchor="middle" fontSize="10.5" fill="var(--ink-2)" transform={`rotate(-90 14 ${M.top + innerH / 2})`}>{spec.yLabel}</text>
        {spec.points.map((p, i) => (
          <g key={i} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <circle cx={x(p.x)} cy={y(p.y)} r={hover === i ? 9 : 6.5} fill={toneHex[p.tone]} opacity="0.85" />
            <circle cx={x(p.x)} cy={y(p.y)} r="13" fill="transparent" />
          </g>
        ))}
        {hover !== null && (
          <g>
            <rect x={Math.min(x(spec.points[hover].x) + 12, VB_W - 150)} y={y(spec.points[hover].y) - 22} width="132" height="24" rx="6" fill="var(--surface)" stroke="var(--line-2)" />
            <text x={Math.min(x(spec.points[hover].x) + 20, VB_W - 142)} y={y(spec.points[hover].y) - 6} fontSize="10.5" fill="var(--ink)">
              ({spec.points[hover].x}, {spec.points[hover].y}) {spec.points[hover].label}
            </text>
          </g>
        )}
      </svg>
      <div className="mt-1 px-1 text-[11px] text-ink3">Each dot is a sampled answer scored by a human and by the judge.</div>
    </div>
  );
}

/* ---------------- HEATMAP ---------------- */
function HeatmapChart({ spec }: { spec: Extract<ChartSpec, { type: "heatmap" }> }) {
  const max = spec.max ?? Math.max(...spec.rows.flatMap((r) => r.values));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] border-separate border-spacing-1.5 text-left">
        <thead>
          <tr>
            <th className="w-24" />
            {spec.columns.map((c) => (
              <th key={c} className="pb-1 text-center font-mono text-[10.5px] font-medium uppercase tracking-wider text-ink3">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {spec.rows.map((r) => (
            <tr key={r.label}>
              <td className="pr-2 text-[12.5px] font-semibold text-ink">{r.label}</td>
              {r.values.map((v, i) => {
                const alpha = 0.12 + (v / max) * 0.8;
                return (
                  <td key={i} className="p-0">
                    <div
                      className="flex h-11 items-center justify-center rounded-lg font-mono text-[12px] font-semibold"
                      style={{
                        background: `color-mix(in srgb, var(--accent) ${Math.round(alpha * 100)}%, var(--surface))`,
                        color: alpha > 0.55 ? "#fff" : "var(--ink)",
                        border: "1px solid var(--line)",
                      }}
                    >
                      {v}
                      {spec.unit}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- QUADRANT ---------------- */
function QuadrantChart({ spec }: { spec: Extract<ChartSpec, { type: "quadrant" }> }) {
  const [hover, setHover] = useState<number | null>(null);
  const innerW = VB_W - M.left - M.right;
  const innerH = VB_H - M.top - M.bottom;
  const x = (v: number) => M.left + v * innerW;
  const y = (v: number) => M.top + (1 - v) * innerH;

  return (
    <div>
      <svg viewBox={`0 0 ${VB_W} ${VB_H}`} className="block h-auto w-full" role="img" aria-label={`${spec.title}. ${spec.subtitle ?? ""}`}>
        {spec.quadrants.map((q) => (
          <g key={q.label}>
            <rect
              x={q.x === 0 ? M.left : M.left + innerW / 2}
              y={q.y === 1 ? M.top : M.top + innerH / 2}
              width={innerW / 2}
              height={innerH / 2}
              fill={toneHex[q.tone]}
              opacity="0.06"
            />
            <text
              x={q.x === 0 ? M.left + 12 : M.left + innerW - 12}
              y={q.y === 1 ? M.top + 20 : M.top + innerH - 12}
              textAnchor={q.x === 0 ? "start" : "end"}
              fontSize="11"
              fontFamily="var(--font-mono)"
              fill={toneHex[q.tone]}
            >
              {q.label}
            </text>
          </g>
        ))}
        <line x1={M.left + innerW / 2} x2={M.left + innerW / 2} y1={M.top} y2={VB_H - M.bottom} stroke="var(--line-2)" />
        <line x1={M.left} x2={VB_W - M.right} y1={M.top + innerH / 2} y2={M.top + innerH / 2} stroke="var(--line-2)" />
        <rect x={M.left} y={M.top} width={innerW} height={innerH} fill="none" stroke="var(--line-2)" />
        {spec.points.map((p, i) => (
          <g key={p.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <circle cx={x(p.x)} cy={y(p.y)} r={hover === i ? 9 : 6.5} fill={toneHex[p.tone]} opacity="0.9" />
            <text x={x(p.x)} y={y(p.y) - 11} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--ink)">
              {p.label}
            </text>
            <circle cx={x(p.x)} cy={y(p.y)} r="14" fill="transparent" />
          </g>
        ))}
        <text x={M.left + innerW / 2} y={VB_H - 8} textAnchor="middle" fontSize="10.5" fill="var(--ink-2)">{spec.xLabel}</text>
        <text x={14} y={M.top + innerH / 2} textAnchor="middle" fontSize="10.5" fill="var(--ink-2)" transform={`rotate(-90 14 ${M.top + innerH / 2})`}>{spec.yLabel}</text>
      </svg>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {spec.quadrants.map((q) => (
          <div key={q.label} className="flex items-start gap-2 rounded-lg border border-line bg-surface2 px-2.5 py-2">
            <span className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: toneHex[q.tone] }} />
            <div>
              <div className="text-[12px] font-semibold text-ink">{q.label}</div>
              <div className="text-[11.5px] leading-snug text-ink2">{q.text}</div>
            </div>
          </div>
        ))}
      </div>
      {hover !== null && (
        <div className="mt-2 font-mono text-[11px] text-ink2">
          {spec.points[hover].label} · cost {(spec.points[hover].x * 100).toFixed(0)}% · quality {(spec.points[hover].y * 100).toFixed(0)}%
        </div>
      )}
    </div>
  );
}

export function ChartFigure({ spec }: { spec: ChartSpec }) {
  const subtitle = "subtitle" in spec ? spec.subtitle : undefined;
  const insight = "insight" in spec ? spec.insight : undefined;
  const legend = spec.type === "bar" ? spec.series.map((s) => s.name) : undefined;
  return (
    <figure className="card-flat overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line bg-surface2 px-4 py-3">
        <div>
          <div className="kicker">Chart</div>
          <div className="mt-0.5 font-serif text-lg leading-snug text-ink">{spec.title}</div>
          {subtitle && <div className="mt-0.5 text-[12px] text-ink2">{subtitle}</div>}
        </div>
        {legend && legend.length === 1 && (
          <span className="chip" style={{ color: "var(--accent)" }}>
            {legend[0]}
          </span>
        )}
      </div>
      <div className="bg-surface px-4 py-4">
        {spec.type === "bar" && <BarChart spec={spec} />}
        {spec.type === "line" && <LineChart spec={spec} />}
        {spec.type === "donut" && <DonutChart spec={spec} />}
        {spec.type === "funnel" && <FunnelChart spec={spec} />}
        {spec.type === "scatter" && <ScatterChart spec={spec} />}
        {spec.type === "heatmap" && <HeatmapChart spec={spec} />}
        {spec.type === "quadrant" && <QuadrantChart spec={spec} />}
      </div>
      {insight && (
        <figcaption className="flex gap-2.5 border-t border-line bg-surface2 px-4 py-3 text-[13px] leading-relaxed text-ink2">
          <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[9px] text-paper">i</span>
          <span>{insight}</span>
        </figcaption>
      )}
    </figure>
  );
}
