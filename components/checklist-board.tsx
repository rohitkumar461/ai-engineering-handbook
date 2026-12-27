"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChecklistItemRow, ChecklistSummary } from "./checklist-widgets";
import { useProgress } from "./progress";
import { ArrowRight, CheckIcon } from "./icons";
import { checklistStages } from "@/lib/content/checklist";
import { modules } from "@/lib/content";

const allIds = checklistStages.flatMap((s) => s.groups.flatMap((g) => g.items.map((i) => i.id)));

export function ChecklistBoard() {
  const { checklist, setAllChecklist } = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const done = mounted ? allIds.filter((id) => checklist[id]).length : 0;
  const pct = Math.round((done / allIds.length) * 100);

  return (
    <div>
      <div className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="kicker">Your ship-readiness</div>
            <div className="mt-2 flex items-end gap-3">
              <span className="display text-5xl text-ink">{mounted ? pct : 0}%</span>
              <span className="pb-2 font-mono text-[12px] text-ink2">
                {mounted ? `${done} / ${allIds.length} items true in code` : `0 / ${allIds.length} items`}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
              Print / save PDF
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setAllChecklist(false)}
              disabled={done === 0}
            >
              Reset ticks
            </button>
          </div>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-surface2">
          <div className="h-2.5 rounded-full bg-emerald transition-all" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-2 text-[12.5px] text-ink3">
          Tick a box only when it is true in code, not in intention. Progress is saved in this browser only — nothing leaves your device.
        </p>
      </div>

      <div className="mt-8 space-y-10">
        {checklistStages.map((stage) => {
          const mod = modules.find((m) => m.no === stage.no);
          const ids = stage.groups.flatMap((g) => g.items.map((i) => i.id));
          return (
            <section key={stage.id} id={stage.id} className="scroll-mt-24">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-serif text-3xl italic text-ink3">{stage.no}</span>
                    <h2 className="display text-[1.65rem] leading-tight text-ink sm:text-[1.9rem]">{stage.title}</h2>
                  </div>
                  <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-ink2">
                    <span className="font-semibold text-ink">Gate: </span>
                    {stage.gate}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {mod && (
                    <Link href={`/handbook/${mod.slug}`} className="btn btn-ghost btn-sm">
                      Read the module <ArrowRight size={13} />
                    </Link>
                  )}
                </div>
              </div>

              <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,1fr)_240px]">
                <div className="space-y-4">
                  {stage.groups.map((group) => (
                    <div key={group.id} className="card-flat overflow-hidden">
                      <div className="flex items-center gap-2 border-b border-line bg-surface2 px-4 py-2.5">
                        <span className="inline-block h-2 w-2 rotate-45 bg-flame" />
                        <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ink">
                          {group.title}
                        </h3>
                      </div>
                      <div>
                        {group.items.map((item) => (
                          <ChecklistItemRow
                            key={item.id}
                            id={item.id}
                            label={item.label}
                            text={item.text}
                            detail={item.detail}
                            tone={group.tone}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <aside className="hidden lg:block">
                  <div className="sticky top-24 space-y-3">
                    <ChecklistSummary ids={ids} />
                    <div className="card-flat p-4">
                      <div className="kicker">Quick links</div>
                      <ul className="mt-2 space-y-1.5">
                        {stage.groups.map((g) => (
                          <li key={g.id}>
                            <a href={`#${g.id}`} className="text-[12.5px] text-ink2 hover:text-ink">
                              {g.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </aside>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-12 rounded-2xl border border-line bg-surface2 p-5">
        <div className="kicker">The pattern underneath all five</div>
        <p className="mt-2 max-w-3xl text-[14px] leading-relaxed text-ink2">
          Every stage is the same move applied to a different layer: make the behaviour observable, write
          down what good looks like, then put a gate in front of the thing that bites. Demos skip the
          gates. Products live and die by them.
        </p>
      </div>
    </div>
  );
}
