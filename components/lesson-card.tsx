"use client";

import { useMemo, useState } from "react";
import { ChartFigure } from "./chart-figure";
import { CodeTabs } from "./code-tabs";
import { FlowDiagram } from "./flow-diagram";
import { CalloutBox, KeyValueTable, Kicker, ToneBadge } from "./ui";
import { CheckIcon, ChevronDown } from "./icons";
import { useProgress } from "./progress";
import { charts } from "@/lib/charts";
import { flows } from "@/lib/diagrams";
import type { Lesson } from "@/lib/types";

function Takeaways({ items }: { items: string[] }) {
  return (
    <div className="card-flat bg-surface2 p-4">
      <div className="kicker">Takeaways</div>
      <ul className="mt-2.5 space-y-2">
        {items.map((t) => (
          <li key={t} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink2">
            <span className="mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-ink text-paper">
              <CheckIcon size={10} />
            </span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LessonCard({ lesson, moduleSlug, index }: { lesson: Lesson; moduleSlug: string; index: number }) {
  const { lessons, toggleLesson } = useProgress();
  const key = `${moduleSlug}:${lesson.id}`;
  const done = Boolean(lessons[key]);
  const [openCheck, setOpenCheck] = useState(false);

  const chart = lesson.chart ? charts[lesson.chart] : undefined;
  const flow = lesson.flow ? flows[lesson.flow] : undefined;

  return (
    <section id={lesson.id} className="scroll-mt-24">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Kicker>{lesson.kicker}</Kicker>
          <h2 className="display mt-2 text-[1.65rem] leading-tight text-ink sm:text-[1.95rem]">
            {lesson.title} {lesson.em && <em>{lesson.em}</em>}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => toggleLesson(key)}
          aria-pressed={done}
          className={`btn btn-sm shrink-0 ${done ? "btn-primary" : "btn-ghost"}`}
        >
          {done ? <CheckIcon size={14} /> : <span className="h-3.5 w-3.5 rounded-full border border-current" />}
          {done ? "Completed" : "Mark complete"}
        </button>
      </div>

      <p className="mt-3 max-w-3xl text-[1.05rem] leading-relaxed text-ink md:text-[1.1rem]">{lesson.summary}</p>

      {lesson.body && (
        <div className="prose-body mt-4 max-w-3xl">
          {lesson.body.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}

      {flow && (
        <div className="mt-6">
          <FlowDiagram spec={flow} />
        </div>
      )}

      {chart && (
        <div className="mt-6">
          <ChartFigure spec={chart} />
          {lesson.chartNote && <p className="mt-2 px-1 text-[12.5px] text-ink3">{lesson.chartNote}</p>}
        </div>
      )}

      {lesson.points && (
        <div className="card-flat mt-6 overflow-hidden">
          {lesson.points.map((p, i) => (
            <div key={p.label} className={`flex flex-col gap-1 px-4 py-3.5 sm:flex-row sm:gap-5 ${i > 0 ? "border-t border-line" : ""}`}>
              <div className="flex w-40 shrink-0 items-center gap-2">
                <span className="inline-block h-2 w-2 rotate-45 bg-flame" />
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-ink">{p.label}</span>
              </div>
              <p className="text-[13.5px] leading-relaxed text-ink2">{p.text}</p>
            </div>
          ))}
        </div>
      )}

      {lesson.table && (
        <div className="mt-6">
          <KeyValueTable head={lesson.table.head} rows={lesson.table.rows} caption={lesson.table.caption} />
        </div>
      )}

      {lesson.code && (
        <div className="mt-6">
          <CodeTabs tabs={lesson.code.tabs} caption={lesson.code.caption} />
        </div>
      )}

      {lesson.callout && (
        <div className="mt-6">
          <CalloutBox label={lesson.callout.label} title={lesson.callout.title} tone={lesson.callout.tone}>
            {lesson.callout.text}
          </CalloutBox>
        </div>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {lesson.check && (
          <div className="card-flat p-4">
            <button
              type="button"
              onClick={() => setOpenCheck((v) => !v)}
              className="flex w-full items-center justify-between gap-2 text-left"
              aria-expanded={openCheck}
            >
              <span className="kicker">Check yourself</span>
              <ChevronDown size={14} className={`text-ink3 transition-transform ${openCheck ? "rotate-180" : ""}`} />
            </button>
            <ul className="mt-3 space-y-2">
              {lesson.check.map((c) => (
                <li key={c} className="flex gap-2 text-[13px] leading-relaxed text-ink2">
                  <span className="mt-1 inline-block h-3.5 w-3.5 shrink-0 rounded-[4px] border border-line2" />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {lesson.takeaways && <Takeaways items={lesson.takeaways} />}
      </div>

      <div className="mt-8 flex items-center gap-3">
        <span className="kicker">Lesson {String(index + 1).padStart(2, "0")}</span>
        <span className="hairline flex-1" />
      </div>
    </section>
  );
}
