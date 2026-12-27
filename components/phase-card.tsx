"use client";

import { useEffect, useState } from "react";
import { useProgress } from "./progress";
import { CheckIcon, ChevronDown } from "./icons";
import { CodeTabs } from "./code-tabs";
import type { ProjectPhase } from "@/lib/types";

export function PhaseCard({ phase, index }: { phase: ProjectPhase; index: number }) {
  const { phases, togglePhase, ready } = useProgress();
  const [open, setOpen] = useState(index === 0);
  const done = ready && Boolean(phases[phase.id]);

  return (
    <article id={phase.id} className="card-flat scroll-mt-24 overflow-hidden">
      <div className="flex flex-wrap items-start gap-3 px-4 py-4 sm:px-5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-start gap-3 text-left"
        >
          <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink font-mono text-[12px] font-semibold text-paper">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span className="min-w-0">
            <span className="kicker">{phase.week}</span>
            <span className="mt-1 block font-serif text-[1.35rem] leading-snug text-ink">{phase.title}</span>
            <span className="mt-1 block text-[13.5px] leading-relaxed text-ink2">{phase.goal}</span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => togglePhase(phase.id)}
            aria-pressed={done}
            className={`btn btn-sm ${done ? "btn-primary" : "btn-ghost"}`}
          >
            {done ? <CheckIcon size={14} /> : <span className="h-3.5 w-3.5 rounded-full border border-current" />}
            {done ? "Done" : "Mark done"}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Collapse week" : "Expand week"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink3 hover:text-ink"
          >
            <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-surface px-4 py-5 sm:px-5">
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <div className="kicker">Tasks</div>
              <ul className="mt-2.5 space-y-2">
                {phase.tasks.map((t) => (
                  <li key={t.id} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink2">
                    <span className="mt-1.5 inline-block h-2 w-2 shrink-0 rotate-45 bg-flame" />
                    <span>{t.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="kicker">Deliverables</div>
              <ul className="mt-2.5 space-y-2">
                {phase.deliverables.map((d) => (
                  <li key={d} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink2">
                    <CheckIcon size={14} className="mt-0.5 shrink-0 text-emerald" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 rounded-xl border border-emerald/25 bg-emeraldsoft/50 p-4">
            <div className="kicker" style={{ color: "var(--emerald)" }}>Acceptance gate — do not start next week until all pass</div>
            <ul className="mt-2 space-y-1.5">
              {phase.acceptance.map((a) => (
                <li key={a} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink">
                  <span className="mt-1 inline-block h-3.5 w-3.5 shrink-0 rounded-[4px] border border-emerald/50" />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </div>

          {phase.pitfall && (
            <div className="mt-4 rounded-xl border border-rose/25 bg-rosesoft/50 px-4 py-3">
              <div className="kicker" style={{ color: "var(--rose)" }}>Pitfall</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink2">{phase.pitfall}</p>
            </div>
          )}

          {phase.code && (
            <div className="mt-5">
              <CodeTabs tabs={phase.code.tabs} caption={phase.code.caption} />
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export function ProjectProgress({ ids }: { ids: string[] }) {
  const { phases, ready } = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const done = ready ? ids.filter((id) => phases[id]).length : 0;
  const pct = Math.round((done / ids.length) * 100);
  return (
    <div className="card-flat p-4">
      <div className="flex items-baseline justify-between gap-3">
        <span className="kicker">Build progress</span>
        <span className="font-mono text-[12px] text-ink2">{mounted ? `${done}/${ids.length} weeks` : `0/${ids.length} weeks`}</span>
      </div>
      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-surface2">
        <div className="h-2 rounded-full bg-flame transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
