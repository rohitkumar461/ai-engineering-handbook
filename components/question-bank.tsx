"use client";

import { useMemo, useState } from "react";
import { questionBank } from "@/lib/content/questions";
import { modules } from "@/lib/content";
import { ChevronDown } from "./icons";

export function QuestionBank() {
  const categories = useMemo(() => ["All", ...Array.from(new Set(questionBank.map((q) => q.category)))], []);
  const levels = ["all", "warm-up", "core", "senior", "staff"] as const;
  const [cat, setCat] = useState("All");
  const [level, setLevel] = useState<(typeof levels)[number]>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questionBank.filter((item) => {
      if (cat !== "All" && item.category !== cat) return false;
      if (level !== "all" && item.level !== level) return false;
      if (q && !`${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [cat, level, query]);

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (open.size === filtered.length) setOpen(new Set());
    else setOpen(new Set(filtered.map((f) => f.id)));
  }

  return (
    <div>
      <div className="card-flat p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 40 senior-level questions…"
            aria-label="Search questions"
            className="w-full rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none placeholder:text-ink3 focus:border-accent lg:max-w-xs"
          />
          <div className="tab-scroll flex gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  cat === c ? "bg-ink text-paper" : "bg-surface2 text-ink2 hover:text-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 lg:ml-auto">
            {levels.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLevel(l)}
                className={`rounded-full px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-wider transition-colors ${
                  level === l ? "bg-accent text-white" : "bg-surface2 text-ink3 hover:text-ink"
                }`}
              >
                {l === "all" ? "all levels" : l}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 text-[12px] text-ink3">
          <span>
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of {questionBank.length} questions
          </span>
          <button type="button" onClick={toggleAll} className="font-mono text-[11px] text-ink2 underline decoration-dotted underline-offset-2 hover:text-ink">
            {open.size === filtered.length && filtered.length > 0 ? "Collapse all answers" : "Reveal all answers"}
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        {filtered.map((q) => {
          const isOpen = open.has(q.id);
          const mod = modules.find((m) => m.slug === q.module);
          return (
            <article key={q.id} className="card-flat overflow-hidden">
              <button
                type="button"
                onClick={() => toggle(q.id)}
                aria-expanded={isOpen}
                className="flex w-full items-start gap-3 px-4 py-4 text-left sm:px-5"
              >
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface2 font-mono text-[10.5px] text-ink2">
                  {q.id.replace("q", "")}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-accentsoft px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-accent">
                      {q.category}
                    </span>
                    <span className="rounded-full bg-surface2 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink3">
                      {q.level}
                    </span>
                    {mod && <span className="hidden font-mono text-[10px] text-ink3 sm:inline">{mod.no} · {mod.stage}</span>}
                  </span>
                  <span className="mt-2 block text-[14.5px] font-medium leading-snug text-ink">{q.question}</span>
                </span>
                <ChevronDown size={16} className={`mt-1 shrink-0 text-ink3 transition-transform ${isOpen ? "rotate-180" : ""}`} />
              </button>
              {isOpen && (
                <div className="border-t border-line bg-surface2 px-4 py-4 sm:px-5">
                  <div className="kicker">Model answer</div>
                  <p className="mt-2 max-w-3xl text-[13.5px] leading-relaxed text-ink2">{q.answer}</p>
                  {q.followUp && (
                    <div className="mt-3 rounded-lg border border-line bg-surface px-3 py-2.5">
                      <span className="kicker">Follow-up</span>
                      <p className="mt-1 text-[13px] text-ink2">{q.followUp}</p>
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
        {filtered.length === 0 && (
          <div className="card-flat p-8 text-center text-sm text-ink2">
            No questions match that filter. Try clearing the search or choosing another category.
          </div>
        )}
      </div>
    </div>
  );
}
