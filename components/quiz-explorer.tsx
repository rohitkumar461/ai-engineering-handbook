"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QuizRunner } from "@/components/quiz-runner";
import { modules } from "@/lib/content";
import { quizQuestions } from "@/lib/content/quiz";

export function QuizExplorer() {
  const [selected, setSelected] = useState<string>("all");
  const counts = new Map<string, number>();
  for (const q of quizQuestions) counts.set(q.module, (counts.get(q.module) ?? 0) + 1);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("module");
    if (fromUrl && modules.some((m) => m.slug === fromUrl)) setSelected(fromUrl);
  }, []);

  return (
    <div>
      <div className="card-flat p-4">
        <div className="kicker">Choose a set</div>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelected("all")}
            className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
              selected === "all" ? "bg-ink text-paper" : "bg-surface2 text-ink2 hover:text-ink"
            }`}
          >
            All modules · {quizQuestions.length}
          </button>
          {modules.map((m) => (
            <button
              key={m.slug}
              type="button"
              onClick={() => setSelected(m.slug)}
              className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                selected === m.slug ? "bg-ink text-paper" : "bg-surface2 text-ink2 hover:text-ink"
              }`}
            >
              {m.no === "00" ? "Foundations" : `Stage ${m.no}`} · {counts.get(m.slug) ?? 0}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <QuizRunner key={selected} moduleFilter={selected === "all" ? undefined : selected} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[13px] text-ink2">
        <span>Want model answers to open-ended questions? Try the question bank.</span>
        <Link href="/questions" className="btn btn-ghost btn-sm">
          Question bank
        </Link>
      </div>
    </div>
  );
}
