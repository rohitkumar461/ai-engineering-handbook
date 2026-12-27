"use client";

import { useMemo } from "react";
import type { FlowEdge, FlowNode, FlowNodeKind, FlowSpec } from "@/lib/diagrams";

const W = 208;
const H = 68;
const GAP_X = 36;
const GAP_Y = 20;
const PAD = 16;
const BACK_GUTTER = 96;

const kindTone: Record<FlowNodeKind, { stroke: string; fill: string; label: string }> = {
  input: { stroke: "var(--sky)", fill: "var(--sky-soft)", label: "var(--sky)" },
  process: { stroke: "var(--accent)", fill: "var(--accent-soft)", label: "var(--accent)" },
  model: { stroke: "var(--violet)", fill: "var(--violet-soft)", label: "var(--violet)" },
  gate: { stroke: "var(--emerald)", fill: "var(--emerald-soft)", label: "var(--emerald)" },
  store: { stroke: "var(--amber)", fill: "var(--amber-soft)", label: "var(--amber)" },
  human: { stroke: "var(--flame)", fill: "var(--flame-soft)", label: "var(--flame)" },
  danger: { stroke: "var(--rose)", fill: "var(--rose-soft)", label: "var(--rose)" },
  output: { stroke: "var(--ink)", fill: "var(--surface-2)", label: "var(--ink)" },
};

interface Placed extends FlowNode {
  x: number;
  y: number;
  layer: number;
  slot: number;
  kind: FlowNodeKind;
}

function layout(nodes: FlowNode[], edges: FlowEdge[], vertical: boolean) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const forward = edges.filter((e) => {
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return false;
    if (e.back) return false;
    return nodes.indexOf(a) < nodes.indexOf(b);
  });

  const layer = new Map<string, number>();
  for (const n of nodes) layer.set(n.id, n.col ?? 0);
  for (let pass = 0; pass < nodes.length; pass++) {
    let changed = false;
    for (const e of forward) {
      const target = layer.get(e.to) ?? 0;
      const candidate = (layer.get(e.from) ?? 0) + 1;
      if (candidate > target) {
        layer.set(e.to, candidate);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const groups = new Map<number, FlowNode[]>();
  for (const n of nodes) {
    const l = layer.get(n.id) ?? 0;
    if (!groups.has(l)) groups.set(l, []);
    groups.get(l)!.push(n);
  }

  const placed = new Map<string, Placed>();
  const layerCount = Math.max(...[...groups.keys()], 0) + 1;
  const maxSlots = Math.max(...[...groups.values()].map((g) => g.length), 1);
  const hasBack = edges.some((e) => {
    if (e.back) return true;
    const a = byId.get(e.from);
    const b = byId.get(e.to);
    if (!a || !b) return false;
    return (layer.get(b.id) ?? 0) <= (layer.get(a.id) ?? 0);
  });

  if (vertical) {
    const nodeW = 320;
    const colW = maxSlots * nodeW + (maxSlots - 1) * GAP_X;
    for (const [l, list] of groups) {
      const rowW = list.length * nodeW + (list.length - 1) * GAP_X;
      const startX = PAD + (colW - rowW) / 2;
      list.forEach((n, s) => {
        placed.set(n.id, {
          ...n,
          layer: l,
          slot: s,
          kind: n.kind ?? "process",
          x: startX + s * (nodeW + GAP_X),
          y: PAD + l * (H + GAP_Y),
        });
      });
    }
    const width = PAD * 2 + colW + (hasBack ? BACK_GUTTER : 0);
    const height = PAD * 2 + layerCount * H + (layerCount - 1) * GAP_Y;
    return { placed, width, height, vertical, nodeW };
  }

  for (const [l, list] of groups) {
    const colH = list.length * H + (list.length - 1) * GAP_Y;
    const fullH = maxSlots * H + (maxSlots - 1) * GAP_Y;
    const startY = PAD + (fullH - colH) / 2;
    list.forEach((n, s) => {
      placed.set(n.id, {
        ...n,
        layer: l,
        slot: s,
        kind: n.kind ?? "process",
        x: PAD + l * (W + GAP_X),
        y: startY + s * (H + GAP_Y),
      });
    });
  }

  const width = PAD * 2 + layerCount * W + (layerCount - 1) * GAP_X;
  const height = PAD * 2 + maxSlots * H + (maxSlots - 1) * GAP_Y + 34;

  return { placed, width, height, vertical, nodeW: W };
}

function edgePath(a: Placed, b: Placed, isBack: boolean, vertical: boolean, width: number, nodeW: number) {
  if (vertical) {
    if (isBack) {
      const sx = a.x + nodeW;
      const sy = a.y + H / 2;
      const tx = b.x + nodeW;
      const ty = b.y + H / 2;
      const bulge = width - PAD - BACK_GUTTER + 34;
      return {
        d: `M ${sx} ${sy} C ${bulge} ${sy}, ${bulge} ${ty}, ${tx} ${ty}`,
        lx: bulge + 6,
        ly: (sy + ty) / 2,
        anchor: "start" as const,
      };
    }
    const sx = a.x + nodeW / 2;
    const sy = a.y + H;
    const tx = b.x + nodeW / 2;
    const ty = b.y;
    const dy = Math.max(18, Math.abs(ty - sy) * 0.45);
    return {
      d: `M ${sx} ${sy} C ${sx} ${sy + dy}, ${tx} ${ty - dy}, ${tx} ${ty}`,
      lx: (sx + tx) / 2,
      ly: (sy + ty) / 2 + 3,
      anchor: "middle" as const,
    };
  }
  if (isBack) {
    const sx = a.x + nodeW / 2;
    const sy = a.y + H;
    const tx = b.x + nodeW / 2;
    const ty = b.y + H;
    const dip = Math.max(sy, ty) + 24;
    return {
      d: `M ${sx} ${sy} C ${sx} ${dip + 8}, ${tx} ${dip + 8}, ${tx} ${ty}`,
      lx: (sx + tx) / 2,
      ly: dip + 14,
      anchor: "middle" as const,
    };
  }
  const sx = a.x + nodeW;
  const sy = a.y + H / 2;
  const tx = b.x;
  const ty = b.y + H / 2;
  const dx = Math.max(22, Math.abs(tx - sx) * 0.45);
  return {
    d: `M ${sx} ${sy} C ${sx + dx} ${sy}, ${tx - dx} ${ty}, ${tx} ${ty}`,
    lx: (sx + tx) / 2,
    ly: (sy + ty) / 2 - 8,
    anchor: "middle" as const,
  };
}

export function FlowDiagram({ spec }: { spec: FlowSpec }) {
  const vertical = spec.direction !== "horizontal";
  const { placed, width, height, nodeW } = useMemo(() => layout(spec.nodes, spec.edges, vertical), [spec, vertical]);

  return (
    <figure className="card-flat overflow-hidden">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line bg-surface2 px-4 py-3">
        <div>
          <div className="kicker">Flow diagram</div>
          <div className="mt-0.5 font-serif text-lg leading-snug text-ink">{spec.title}</div>
        </div>
        <div className="flex flex-wrap gap-2 font-mono text-[10px] text-ink3">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "var(--sky)" }} />
            input
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "var(--accent)" }} />
            step
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "var(--emerald)" }} />
            gate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: "var(--rose)" }} />
            fail path
          </span>
        </div>
      </div>

      <div className="bg-surface px-3 py-4 sm:px-5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`${spec.title}. ${spec.caption ?? ""}`}
          className="mx-auto block h-auto w-full"
          style={{ maxWidth: vertical ? Math.min(width, 560) : width }}
        >
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--ink-3)" />
            </marker>
            <marker id="arrow-back" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--flame)" />
            </marker>
          </defs>

          {spec.edges.map((e, i) => {
            const a = placed.get(e.from);
            const b = placed.get(e.to);
            if (!a || !b) return null;
            const isBack = Boolean(e.back) || b.layer <= a.layer;
            const p = edgePath(a, b, isBack, vertical, width, nodeW);
            return (
              <g key={i}>
                <path
                  d={p.d}
                  fill="none"
                  stroke={isBack ? "var(--flame)" : "var(--ink-3)"}
                  strokeWidth="1.5"
                  strokeDasharray={isBack ? "5 4" : undefined}
                  markerEnd={isBack ? "url(#arrow-back)" : "url(#arrow)"}
                  opacity={isBack ? 0.85 : 0.7}
                />
                {e.label && (
                  <g>
                    <rect
                      x={p.anchor === "start" ? p.lx - 4 : p.lx - e.label.length * 3.1 - 6}
                      y={p.ly - 10}
                      width={e.label.length * 6.2 + 10}
                      height={17}
                      rx={8}
                      fill="var(--surface)"
                      stroke="var(--line)"
                    />
                    <text
                      x={p.anchor === "start" ? p.lx + 1 : p.lx}
                      y={p.ly + 2}
                      textAnchor={p.anchor}
                      fontSize="9.5"
                      fontFamily="var(--font-mono)"
                      fill={isBack ? "var(--flame)" : "var(--ink-2)"}
                    >
                      {e.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {[...placed.values()].map((n) => {
            const tone = kindTone[n.kind];
            return (
              <g key={n.id}>
                <rect x={n.x} y={n.y} width={nodeW} height={H} rx={12} fill="var(--surface)" stroke="var(--line-2)" strokeWidth="1" />
                <rect x={n.x} y={n.y} width={5} height={H} rx={2.5} fill={tone.stroke} />
                <foreignObject x={n.x + 14} y={n.y + 9} width={nodeW - 24} height={H - 12}>
                  <div style={{ fontFamily: "var(--font-sans)", lineHeight: 1.2 }}>
                    <div style={{ fontSize: 13, fontWeight: 650, color: "var(--ink)", letterSpacing: "-0.01em" }}>{n.label}</div>
                    {n.sub && <div style={{ fontSize: 10.8, color: "var(--ink-2)", marginTop: 3 }}>{n.sub}</div>}
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>
      </div>

      {spec.caption && (
        <figcaption className="border-t border-line px-4 py-3 text-[13px] leading-relaxed text-ink2">{spec.caption}</figcaption>
      )}
    </figure>
  );
}
