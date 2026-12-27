import type { ReactNode } from "react";
import type { Tone } from "@/lib/types";

export function Kicker({ children }: { children: ReactNode }) {
  return <div className="kicker">{children}</div>;
}

export function PageHeader({
  kicker,
  title,
  em,
  lede,
  children,
}: {
  kicker: string;
  title: string;
  em?: string;
  lede?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line paper-grain">
      <div className="container-page py-12 md:py-16">
        <Kicker>{kicker}</Kicker>
        <h1 className="display mt-4 max-w-4xl text-[2.35rem] leading-[1.02] text-ink sm:text-5xl md:text-[3.6rem]">
          {title} {em && <em>{em}</em>}
        </h1>
        {lede && <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-ink2 md:text-lg">{lede}</p>}
        {children && <div className="mt-7">{children}</div>}
      </div>
    </header>
  );
}

export function SectionHeading({
  kicker,
  title,
  em,
  id,
  className = "",
}: {
  kicker?: string;
  title: string;
  em?: string;
  id?: string;
  className?: string;
}) {
  return (
    <div id={id} className={`scroll-mt-24 ${className}`}>
      {kicker && <Kicker>{kicker}</Kicker>}
      <h2 className="display mt-2 text-[1.7rem] leading-tight text-ink sm:text-[2.05rem]">
        {title} {em && <em>{em}</em>}
      </h2>
    </div>
  );
}

const toneBg: Record<Tone, string> = {
  accent: "bg-accentsoft text-accent border-accent/20",
  flame: "bg-flamesoft text-flame border-flame/20",
  emerald: "bg-emeraldsoft text-emerald border-emerald/20",
  rose: "bg-rosesoft text-rose border-rose/20",
  amber: "bg-ambersoft text-amber border-amber/20",
  sky: "bg-skysoft text-sky border-sky/20",
  violet: "bg-violetsoft text-violet border-violet/20",
};

export function ToneBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${toneBg[tone]}`}>
      {children}
    </span>
  );
}

export function CalloutBox({
  label,
  title,
  tone = "accent",
  children,
}: {
  label: string;
  title?: string;
  tone?: Tone;
  children: ReactNode;
}) {
  const bar: Record<Tone, string> = {
    accent: "bg-accent",
    flame: "bg-flame",
    emerald: "bg-emerald",
    rose: "bg-rose",
    amber: "bg-amber",
    sky: "bg-sky",
    violet: "bg-violet",
  };
  return (
    <aside className="card-flat relative overflow-hidden pl-5">
      <div className={`absolute inset-y-0 left-0 w-1.5 ${bar[tone]}`} />
      <div className="px-4 py-4 sm:px-5">
        <div className="kicker" style={{ color: "var(--ink-2)" }}>{label}</div>
        {title && <div className="mt-1 font-serif text-lg leading-snug text-ink">{title}</div>}
        <div className="mt-1.5 text-[14px] leading-relaxed text-ink2">{children}</div>
      </div>
    </aside>
  );
}

export function KeyValueTable({ head, rows, caption }: { head: string[]; rows: string[][]; caption?: string }) {
  return (
    <figure className="card-flat overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] border-collapse text-left">
          <thead>
            <tr className="border-b border-line bg-surface2">
              {head.map((h) => (
                <th key={h} className="px-4 py-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink3">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="border-b border-line last:border-0">
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-4 py-3 align-top text-[13.5px] leading-relaxed ${
                      j === 0 ? "font-semibold text-ink" : "text-ink2"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {caption && <figcaption className="border-t border-line bg-surface2 px-4 py-2.5 text-[12px] text-ink2">{caption}</figcaption>}
    </figure>
  );
}
