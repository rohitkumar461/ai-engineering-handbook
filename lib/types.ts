export type Tone =
  | "accent"
  | "flame"
  | "emerald"
  | "rose"
  | "amber"
  | "sky"
  | "violet";

export interface Point {
  label: string;
  text: string;
}

export interface CalloutBlock {
  label: string;
  title?: string;
  text: string;
  tone?: Tone;
}

export interface TableBlock {
  head: string[];
  rows: string[][];
  caption?: string;
}

export interface CodeTab {
  label: string;
  lang: string;
  code: string;
}

export interface CodeBlock {
  tabs: CodeTab[];
  caption?: string;
}

export interface Lesson {
  id: string;
  kicker: string;
  title: string;
  em?: string;
  summary: string;
  body?: string[];
  points?: Point[];
  flow?: string;
  chart?: string;
  chartNote?: string;
  table?: TableBlock;
  callout?: CalloutBlock;
  code?: CodeBlock;
  check?: string[];
  takeaways?: string[];
}

export interface LabStep {
  title: string;
  text: string;
}

export interface Lab {
  title: string;
  brief: string;
  steps: LabStep[];
}

export interface Module {
  slug: string;
  no: string;
  stage: string;
  title: string;
  em: string;
  tagline: string;
  intro: string[];
  tone: Tone;
  minutes: number;
  gate: string;
  source: string;
  lessons: Lesson[];
  lab: Lab;
  quizIds: string[];
}

export interface QuizQuestion {
  id: string;
  module: string;
  difficulty: "easy" | "medium" | "hard";
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface BankQuestion {
  id: string;
  category: string;
  module: string;
  level: "warm-up" | "core" | "senior" | "staff";
  question: string;
  answer: string;
  followUp?: string;
}

export interface GlossaryTerm {
  term: string;
  category: string;
  definition: string;
  related?: string[];
}

export interface ChecklistItem {
  id: string;
  label: string;
  text: string;
  detail?: string;
}

export interface ChecklistGroup {
  id: string;
  title: string;
  tone: Tone;
  items: ChecklistItem[];
}

export interface ChecklistStage {
  id: string;
  no: string;
  title: string;
  short: string;
  tone: Tone;
  gate: string;
  groups: ChecklistGroup[];
}

export interface ProjectPhase {
  id: string;
  week: string;
  title: string;
  goal: string;
  tone: Tone;
  deliverables: string[];
  tasks: { id: string; text: string }[];
  acceptance: string[];
  files?: string[];
  code?: CodeBlock;
  pitfall?: string;
}
