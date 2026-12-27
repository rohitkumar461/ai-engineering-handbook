"use client";

import { useEffect, useState } from "react";
import { useProgress } from "./progress";
import type { Tone } from "@/lib/types";
import { CheckIcon } from "./icons";

const toneText: Record<Tone, string> = {
  accent: "text-accent",
  flame: "text-flame",
  emerald: "text-emerald",
  rose: "text-rose",
  amber: "text-amber",
  sky: "text-sky",
  violet: "text-violet",
};

export function ChecklistItemRow({
  id,
  label,
  text,
  detail,
  tone,
}: {
  id: string;
  label: string;
  text: string;
  detail?: string;
  tone: Tone;
}) {
  const { checklist, toggleChecklist, ready } = useProgress();
  const [open, setOpen] = useState(false);
  const checked = ready && Boolean(checklist[id]);

  return (
    <div className={`border-b border-line last:border-0 ${checked ? "bg-emeraldsoft/30" : ""}`}>
      <div className="flex items-start gap-3 px-4 py-3.5">
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={`${label}: ${text}`}
          onClick={() => toggleChecklist(id)}
          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
            checked ? "border-emerald bg-emerald text-white" : "border-line2 bg-surface text-transparent hover:border-ink"
          }`}
        >
          <CheckIcon size={12} />
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] ${toneText[tone]}`}>{label}</span>
            {detail && (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="ml-auto font-mono text-[10.5px] text-ink3 underline decoration-dotted underline-offset-2 hover:text-ink"
              >
                {open ? "hide detail" : "detail"}
              </button>
            )}
          </div>
          <p className={`mt-1 text-[13.5px] leading-relaxed ${checked ? "text-ink3 line-through decoration-ink3/40" : "text-ink2"}`}>
            {text}
          </p>
          {open && detail && (
            <p className="mt-2 rounded-lg border border-line bg-surface2 px-3 py-2 text-[12.5px] leading-relaxed text-ink2">{detail}</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ChecklistSummary({ ids }: { ids: string[] }) {
  const { checklist, ready } = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const done = ready ? ids.filter((id) => checklist[id]).length : 0;
  const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;

  return (
    <div className="card-flat p-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="kicker">Stage progress</span>
        <span className="font-mono text-[12px] text-ink2">
          {mounted ? `${done}/${ids.length}` : `0/${ids.length}`}
        </span>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface2">
        <div className="h-2 rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-2 text-[11.5px] text-ink3">{pct === 100 ? "Gate ready. Move to the next stage." : "Tick each item only when it is true in code, not in intention."}</p>
    </div>
  );
}
