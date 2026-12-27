"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type ProgressState = {
  ready: boolean;
  checklist: Record<string, boolean>;
  lessons: Record<string, boolean>;
  quizzes: Record<string, { best: number; total: number; last: number }>;
  phases: Record<string, boolean>;
  toggleChecklist: (id: string) => void;
  setAllChecklist: (value: boolean) => void;
  toggleLesson: (id: string) => void;
  setQuiz: (module: string, score: number, total: number) => void;
  togglePhase: (id: string) => void;
  reset: () => void;
};

const KEY = "aih-progress-v1";

const Ctx = createContext<ProgressState | null>(null);

type Persisted = Pick<ProgressState, "checklist" | "lessons" | "quizzes" | "phases">;

const empty: Persisted = { checklist: {}, lessons: {}, quizzes: {}, phases: {} };

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<Persisted>(empty);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setState({ ...empty, ...(JSON.parse(raw) as Persisted) });
    } catch {
      // ignore corrupt storage
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // storage full or blocked
    }
  }, [state, ready]);

  const toggleChecklist = useCallback((id: string) => {
    setState((s) => ({ ...s, checklist: { ...s.checklist, [id]: !s.checklist[id] } }));
  }, []);

  const setAllChecklist = useCallback((value: boolean) => {
    setState((s) => {
      const next: Record<string, boolean> = {};
      for (const id of Object.keys(s.checklist)) next[id] = value;
      return { ...s, checklist: value ? {} : next };
    });
  }, []);

  const toggleLesson = useCallback((id: string) => {
    setState((s) => ({ ...s, lessons: { ...s.lessons, [id]: !s.lessons[id] } }));
  }, []);

  const setQuiz = useCallback((module: string, score: number, total: number) => {
    setState((s) => {
      const prev = s.quizzes[module];
      return {
        ...s,
        quizzes: {
          ...s.quizzes,
          [module]: { best: Math.max(prev?.best ?? 0, score), total, last: score },
        },
      };
    });
  }, []);

  const togglePhase = useCallback((id: string) => {
    setState((s) => ({ ...s, phases: { ...s.phases, [id]: !s.phases[id] } }));
  }, []);

  const reset = useCallback(() => setState(empty), []);

  const value = useMemo<ProgressState>(
    () => ({ ready, ...state, toggleChecklist, setAllChecklist, toggleLesson, setQuiz, togglePhase, reset }),
    [ready, state, toggleChecklist, setAllChecklist, toggleLesson, setQuiz, togglePhase, reset],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProgress must be used inside ProgressProvider");
  return ctx;
}
