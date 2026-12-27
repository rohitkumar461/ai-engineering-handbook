"use client";

import { useMemo, useState } from "react";
import { quizQuestions } from "@/lib/content/quiz";
import { modules } from "@/lib/content";
import { useProgress } from "./progress";
import { CheckIcon, XIcon } from "./icons";

const letters = ["A", "B", "C", "D"];

function shuffle<T>(arr: T[], seed: number): T[] {
  const a = [...arr];
  let s = seed;
  const rand = () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function QuizRunner({ moduleFilter }: { moduleFilter?: string }) {
  const pool = useMemo(
    () => (moduleFilter ? quizQuestions.filter((q) => q.module === moduleFilter) : quizQuestions),
    [moduleFilter],
  );
  const [order, setOrder] = useState(() => shuffle(pool.map((q) => q.id), 7));
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [finished, setFinished] = useState(false);
  const { setQuiz } = useProgress();

  const questions = useMemo(() => {
    const byId = new Map(pool.map((q) => [q.id, q]));
    return order.map((id) => byId.get(id)!).filter(Boolean);
  }, [order, pool]);

  const q = questions[current];
  const total = questions.length;
  const correctCount = Object.values(answers).filter(Boolean).length;

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    setAnswers((a) => ({ ...a, [q.id]: i === q.answer }));
  }

  function next() {
    if (current + 1 >= total) {
      const score = Object.values(answers).filter(Boolean).length;
      const key = moduleFilter ?? "all";
      setQuiz(key, score, total);
      setFinished(true);
      return;
    }
    setCurrent((c) => c + 1);
    setPicked(null);
  }

  function restart() {
    setOrder(shuffle(pool.map((q) => q.id), Date.now() % 100000));
    setCurrent(0);
    setPicked(null);
    setAnswers({});
    setFinished(false);
  }

  if (finished) {
    const score = Object.values(answers).filter(Boolean).length;
    const pct = Math.round((score / total) * 100);
    const verdict =
      pct >= 90
        ? "Ship-ready. You can defend every gate."
        : pct >= 70
          ? "Solid. Re-read the lessons you missed and retake."
          : pct >= 50
            ? "Halfway. The explanations below are your study list."
            : "Go back to the module — then come back stronger.";
    return (
      <div className="card p-6 sm:p-8">
        <div className="kicker">Result</div>
        <div className="mt-3 flex flex-wrap items-end gap-6">
          <div className="display text-6xl text-ink">{pct}%</div>
          <div className="pb-2">
            <div className="text-[15px] font-semibold text-ink">
              {score} / {total} correct
            </div>
            <div className="text-[13px] text-ink2">{verdict}</div>
          </div>
        </div>
        <div className="mt-6 space-y-2">
          {questions.map((qq) => {
            const ok = answers[qq.id];
            return (
              <details key={qq.id} className="group rounded-xl border border-line bg-surface2 px-4 py-3">
                <summary className="flex cursor-pointer list-none items-start gap-3">
                  <span
                    className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      ok ? "bg-emeraldsoft text-emerald" : "bg-rosesoft text-rose"
                    }`}
                  >
                    {ok ? <CheckIcon size={12} /> : <XIcon size={12} />}
                  </span>
                  <span className="flex-1 text-[13.5px] font-medium leading-snug text-ink">{qq.question}</span>
                </summary>
                <div className="mt-2 pl-8 text-[13px] leading-relaxed text-ink2">
                  <div className="font-semibold text-ink">Correct: {qq.options[qq.answer]}</div>
                  <p className="mt-1">{qq.explanation}</p>
                </div>
              </details>
            );
          })}
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" className="btn btn-primary" onClick={restart}>
            Retake quiz
          </button>
        </div>
      </div>
    );
  }

  const moduleName = modules.find((m) => m.slug === q.module)?.stage ?? q.module;

  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line bg-surface2 px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="kicker">Question {current + 1} / {total}</span>
          <TonePill difficulty={q.difficulty} />
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden text-[11.5px] text-ink3 sm:inline">{moduleName}</span>
          <span className="font-mono text-[11px] text-ink2">{correctCount} correct</span>
        </div>
      </div>
      <div className="h-1 w-full bg-surface2">
        <div className="h-1 bg-accent transition-all" style={{ width: `${((current + (picked !== null ? 1 : 0)) / total) * 100}%` }} />
      </div>

      <div className="p-5 sm:p-7">
        <h3 className="font-serif text-[1.35rem] leading-snug text-ink sm:text-[1.55rem]">{q.question}</h3>
        <div className="mt-5 grid gap-2.5">
          {q.options.map((opt, i) => {
            const isAnswer = i === q.answer;
            const isPicked = picked === i;
            let cls = "border-line bg-surface hover:border-ink2 hover:bg-surface2";
            if (picked !== null) {
              if (isAnswer) cls = "border-emerald bg-emeraldsoft";
              else if (isPicked) cls = "border-rose bg-rosesoft";
              else cls = "border-line bg-surface opacity-60";
            }
            return (
              <button
                key={i}
                type="button"
                onClick={() => choose(i)}
                disabled={picked !== null}
                className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${cls}`}
              >
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-line2 bg-surface font-mono text-[11px] text-ink2">
                  {picked !== null && isAnswer ? <CheckIcon size={12} className="text-emerald" /> : picked !== null && isPicked ? <XIcon size={12} className="text-rose" /> : letters[i]}
                </span>
                <span className="text-[14px] leading-snug text-ink">{opt}</span>
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="mt-5 rounded-xl border border-line bg-surface2 p-4">
            <div className="kicker" style={{ color: picked === q.answer ? "var(--emerald)" : "var(--rose)" }}>
              {picked === q.answer ? "Correct" : "Not quite"}
            </div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink2">{q.explanation}</p>
            <div className="mt-4">
              <button type="button" className="btn btn-primary btn-sm" onClick={next}>
                {current + 1 >= total ? "See results" : "Next question"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TonePill({ difficulty }: { difficulty: "easy" | "medium" | "hard" }) {
  const map = {
    easy: "bg-emeraldsoft text-emerald",
    medium: "bg-ambersoft text-amber",
    hard: "bg-rosesoft text-rose",
  } as const;
  return <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${map[difficulty]}`}>{difficulty}</span>;
}
