import type { Tone } from "./types";

export const toneHex: Record<Tone, string> = {
  accent: "#4338ca",
  flame: "#ea580c",
  emerald: "#047857",
  rose: "#be123c",
  amber: "#b45309",
  sky: "#0369a1",
  violet: "#6d28d9",
};

export interface SeriesPoint {
  label: string;
  value: number;
  note?: string;
}

export interface BarChartSpec {
  type: "bar";
  title: string;
  subtitle?: string;
  unit?: string;
  series: { name: string; tone: Tone; points: SeriesPoint[] }[];
  stacked?: boolean;
  max?: number;
  insight?: string;
}

export interface LineChartSpec {
  type: "line";
  title: string;
  subtitle?: string;
  unit?: string;
  xLabels: string[];
  series: { name: string; tone: Tone; values: number[] }[];
  yMax?: number;
  bands?: { from: number; to: number; label: string; tone: Tone }[];
  insight?: string;
}

export interface DonutChartSpec {
  type: "donut";
  title: string;
  subtitle?: string;
  centerValue: string;
  centerLabel: string;
  segments: { label: string; value: number; tone: Tone; note?: string }[];
  insight?: string;
}

export interface FunnelChartSpec {
  type: "funnel";
  title: string;
  subtitle?: string;
  steps: { label: string; value: number; note?: string; tone: Tone }[];
  insight?: string;
}

export interface ScatterChartSpec {
  type: "scatter";
  title: string;
  subtitle?: string;
  xLabel: string;
  yLabel: string;
  xMax?: number;
  yMax?: number;
  zones?: { x: number; y: number; label: string; tone: Tone }[];
  points: { x: number; y: number; label: string; tone: Tone; size?: number }[];
  insight?: string;
}

export interface HeatmapSpec {
  type: "heatmap";
  title: string;
  subtitle?: string;
  columns: string[];
  rows: { label: string; values: number[] }[];
  max?: number;
  unit?: string;
  insight?: string;
}

export interface QuadrantSpec {
  type: "quadrant";
  title: string;
  subtitle?: string;
  xLabel: string;
  yLabel: string;
  quadrants: { x: 0 | 1; y: 0 | 1; label: string; text: string; tone: Tone }[];
  points: { x: number; y: number; label: string; tone: Tone }[];
  insight?: string;
}

export type ChartSpec =
  | BarChartSpec
  | LineChartSpec
  | DonutChartSpec
  | FunnelChartSpec
  | ScatterChartSpec
  | HeatmapSpec
  | QuadrantSpec;

const errorTaxonomy: DonutChartSpec = {
  type: "donut",
  title: "Where production AI failures actually come from",
  subtitle: "Share of incidents in a typical LLM feature, after the demo works",
  centerValue: "78%",
  centerLabel: "plumbing, not the model",
  segments: [
    { label: "Output contract breaks", value: 26, tone: "rose", note: "malformed JSON, missing field, wrong enum" },
    { label: "Retrieval misses", value: 22, tone: "amber", note: "wrong chunk, stale index, no citation" },
    { label: "Agent out of bounds", value: 17, tone: "flame", note: "loop, bad tool args, destructive call" },
    { label: "Prompt / model drift", value: 13, tone: "violet", note: "silent alias change, unversioned edit" },
    { label: "Cost and latency spikes", value: 12, tone: "sky", note: "context bloat, retry storms" },
    { label: "Model capability limits", value: 10, tone: "emerald", note: "genuinely too hard for the model" },
  ],
  insight:
    "Only about one in ten incidents is the model being unable to do the task. The rest are contracts, retrieval, loops, and drift — all engineering.",
};

const promptRoi: BarChartSpec = {
  type: "bar",
  title: "Return on engineering effort: which fix buys the most reliability",
  subtitle: "Relative improvement in task success rate per unit of work, typical RAG assistant",
  unit: "% lift",
  series: [
    {
      name: "Success-rate lift",
      tone: "accent",
      points: [
        { label: "Better prompt wording", value: 8, note: "cheap, small, plateaus fast" },
        { label: "Structured output + repair", value: 24, note: "kills the largest failure class" },
        { label: "Hybrid retrieval + rerank", value: 31, note: "the single biggest RAG win" },
        { label: "Step and cost caps", value: 19, note: "turns infinite loops into clean stops" },
        { label: "Eval set in CI", value: 27, note: "prevents every future regression" },
        { label: "Model upgrade", value: 6, note: "expensive, and masks the real bug" },
      ],
    },
  ],
  insight:
    "Teams reach for a bigger model first because it is one line of code. The chart says the compounding wins are contracts, retrieval, and a gate.",
};

const recallCurve: LineChartSpec = {
  type: "line",
  title: "Retrieval quality: recall@k by strategy",
  subtitle: "Labelled eval set, 400 questions, answer must appear in the top-k passages",
  unit: "% recall",
  xLabels: ["k=1", "k=3", "k=5", "k=10", "k=20", "k=50", "k=100"],
  series: [
    { name: "Dense only", tone: "sky", values: [42, 61, 70, 78, 84, 89, 91] },
    { name: "BM25 only", tone: "amber", values: [38, 57, 67, 76, 83, 88, 90] },
    { name: "Hybrid + rerank", tone: "emerald", values: [66, 83, 91, 95, 97, 98, 98] },
  ],
  yMax: 100,
  bands: [{ from: 0, to: 70, label: "below usable for support answers", tone: "rose" }],
  insight:
    "Dense-only never gets past 70% at k=5, which is what most demos feed the model. Retrieve wide (k=50), rerank narrow, and measure at k=5 after reranking.",
};

const tokenBudget: BarChartSpec = {
  type: "bar",
  title: "Where a 32k context window actually goes",
  subtitle: "Token budget for a support agent, before and after deliberate budgeting",
  unit: "tokens",
  stacked: true,
  max: 32000,
  series: [
    {
      name: "System + tools",
      tone: "accent",
      points: [
        { label: "Naive", value: 4200, note: "verbose tool docs" },
        { label: "Budgeted", value: 1800, note: "tight schemas, cached prefix" },
      ],
    },
    {
      name: "Conversation history",
      tone: "sky",
      points: [
        { label: "Naive", value: 14800, note: "full transcript every turn" },
        { label: "Budgeted", value: 2400, note: "summary + last 6 turns" },
      ],
    },
    {
      name: "Retrieved passages",
      tone: "emerald",
      points: [
        { label: "Naive", value: 9600, note: "12 chunks, unranked" },
        { label: "Budgeted", value: 3000, note: "5 reranked chunks" },
      ],
    },
    {
      name: "Headroom for output",
      tone: "flame",
      points: [
        { label: "Naive", value: 1400, note: "whatever is left" },
        { label: "Budgeted", value: 4800, note: "reserved before the call" },
      ],
    },
  ],
  insight:
    "Naive context spends 90% of the window on things the model does not need, and starves the answer. Budget each channel explicitly and reserve output tokens first.",
};

const agentCost: LineChartSpec = {
  type: "line",
  title: "Cost per task as an agent loops",
  subtitle: "Cumulative USD for one research task, with and without a leash",
  unit: "USD",
  xLabels: ["step 1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
  series: [
    { name: "No cap", tone: "rose", values: [0.04, 0.1, 0.19, 0.31, 0.47, 0.68, 0.95, 1.3, 1.75, 2.4] },
    { name: "Step + cost cap", tone: "emerald", values: [0.04, 0.09, 0.15, 0.22, 0.29, 0.36, 0.36, 0.36, 0.36, 0.36] },
  ],
  insight:
    "The unconstrained agent is not 'more thorough', it is a subscription with no ceiling. A cap at step 6 plus a clean partial answer bounds the worst case at 15 cents.",
};

const latencyBudget: BarChartSpec = {
  type: "bar",
  title: "Latency budget for a streamed answer (p95, milliseconds)",
  subtitle: "Target: first token under 900ms, full answer under 6s",
  unit: "ms",
  series: [
    {
      name: "Budget",
      tone: "sky",
      points: [
        { label: "Auth + gateway", value: 40 },
        { label: "Input guard", value: 30 },
        { label: "Query embed", value: 90 },
        { label: "Hybrid retrieve", value: 120 },
        { label: "Rerank 50 -> 5", value: 260 },
        { label: "TTFT (model)", value: 650 },
        { label: "Generation", value: 4200 },
        { label: "Output check", value: 60 },
      ],
    },
  ],
  insight:
    "Reranking looks expensive per call and is the cheapest way to cut generation time: fewer, better tokens in, shorter and more accurate answers out.",
};

const evalFunnel: FunnelChartSpec = {
  type: "funnel",
  title: "From logged traces to a release gate",
  subtitle: "How 10,000 production traces become 60 evals that run on every pull request",
  steps: [
    { label: "Production traces", value: 10000, note: "logged with steps, cost, outcome", tone: "sky" },
    { label: "Sampled for reading", value: 400, note: "hand-read, 30 minutes a week", tone: "violet" },
    { label: "Failure modes named", value: 14, note: "clustered, counted, prioritised", tone: "amber" },
    { label: "Eval cases written", value: 60, note: "one to five per failure mode", tone: "emerald" },
    { label: "Cases gating deploys", value: 60, note: "run in CI in under 3 minutes", tone: "accent" },
  ],
  insight:
    "You do not need a thousand evals. You need every real failure mode represented at least once, and a gate that refuses to merge a regression.",
};

const judgeCalibration: ScatterChartSpec = {
  type: "scatter",
  title: "Is your LLM judge calibrated?",
  subtitle: "Judge score vs human label on 80 sampled answers (0-10)",
  xLabel: "Human label",
  yLabel: "Judge score",
  xMax: 10,
  yMax: 10,
  zones: [
    { x: 0.28, y: 0.78, label: "Judge too harsh", tone: "sky" },
    { x: 0.74, y: 0.78, label: "Agreement band", tone: "emerald" },
    { x: 0.74, y: 0.26, label: "Judge too generous", tone: "rose" },
  ],
  points: [
    { x: 1, y: 1.2, label: "1", tone: "emerald" },
    { x: 2, y: 1.6, label: "2", tone: "emerald" },
    { x: 2, y: 3.4, label: "2b", tone: "emerald" },
    { x: 3, y: 2.8, label: "3", tone: "emerald" },
    { x: 4, y: 4.4, label: "4", tone: "emerald" },
    { x: 4, y: 2.9, label: "4b", tone: "emerald" },
    { x: 5, y: 5.1, label: "5", tone: "emerald" },
    { x: 5, y: 6.4, label: "5b", tone: "emerald" },
    { x: 6, y: 5.6, label: "6", tone: "emerald" },
    { x: 6, y: 7.6, label: "6b", tone: "emerald" },
    { x: 7, y: 7.1, label: "7", tone: "emerald" },
    { x: 8, y: 7.8, label: "8", tone: "emerald" },
    { x: 8, y: 8.9, label: "8b", tone: "emerald" },
    { x: 9, y: 8.4, label: "9", tone: "emerald" },
    { x: 9, y: 9.3, label: "9b", tone: "emerald" },
    { x: 10, y: 9.6, label: "10", tone: "emerald" },
  ],
  insight:
    "An uncalibrated judge is a vibe with an API bill. Sample 50-100 answers, label them by hand, and only trust the judge once it agrees with humans on the band that matters.",
};

const agentReliability: LineChartSpec = {
  type: "line",
  title: "Agent task success by step budget",
  subtitle: "Which failure mode dominates as the agent gets more steps",
  unit: "% of tasks",
  xLabels: ["2", "4", "6", "8", "10", "12", "14", "16", "20"],
  series: [
    { name: "Completed correctly", tone: "emerald", values: [38, 62, 74, 79, 80, 78, 74, 69, 55] },
    { name: "Stopped cleanly (cap hit)", tone: "amber", values: [4, 6, 9, 12, 16, 19, 23, 28, 40] },
    { name: "Looped / wasted spend", tone: "rose", values: [2, 4, 7, 10, 14, 19, 25, 32, 48] },
  ],
  yMax: 100,
  insight:
    "More steps do not mean more success. Past a point the agent starts looping and burning budget. Find your knee on a labelled set and cap just after it.",
};

const memoryTiers: HeatmapSpec = {
  type: "heatmap",
  title: "Cost and capability of each memory level",
  subtitle: "Rough score 1-5 (5 = high) across five production dimensions",
  columns: ["Capability", "Cost", "Latency", "Complexity", "Risk"],
  max: 5,
  rows: [
    { label: "Stateless", values: [1, 1, 1, 1, 1] },
    { label: "Buffer", values: [2, 2, 1, 1, 2] },
    { label: "Summary", values: [3, 2, 2, 2, 2] },
    { label: "Retrieval", values: [4, 3, 3, 4, 3] },
    { label: "Persistent", values: [5, 4, 3, 5, 5] },
  ],
  unit: "/5",
  insight:
    "Every rung up buys capability and pays in cost, complexity and risk. Start at stateless, move up only when an eval proves the task fails without it.",
};

const modelRouter: QuadrantSpec = {
  type: "quadrant",
  title: "Routing requests to the right-sized model",
  subtitle: "Quality vs cost per 1k requests; the answer is usually a cascade, not one model",
  xLabel: "Cost per 1k requests (USD) ->",
  yLabel: "Eval score ->",
  quadrants: [
    { x: 0, y: 1, label: "Frontier", text: "Best quality, highest cost. Use only where evals prove it is needed.", tone: "violet" },
    { x: 1, y: 1, label: "Sweet spot", text: "Small model + good contracts + retrieval. Most traffic lives here.", tone: "emerald" },
    { x: 0, y: 0, label: "Avoid", text: "Expensive and weak. This is a routing bug.", tone: "rose" },
    { x: 1, y: 0, label: "Cheap fallback", text: "Low cost, lower quality. Good for classification and extraction.", tone: "sky" },
  ],
  points: [
    { x: 0.22, y: 0.9, label: "Frontier model", tone: "violet" },
    { x: 0.66, y: 0.78, label: "Mid model", tone: "accent" },
    { x: 0.42, y: 0.72, label: "Small + rerank", tone: "emerald" },
    { x: 0.16, y: 0.42, label: "Small raw", tone: "rose" },
    { x: 0.8, y: 0.38, label: "Tiny classifier", tone: "sky" },
  ],
  insight:
    "Send everything to a small model with retrieval and structured outputs first. Escalate only the requests that fail a confidence or validation check.",
};

const evalCoverage: BarChartSpec = {
  type: "bar",
  title: "What a mature eval suite covers",
  subtitle: "Coverage weight by eval type in a production regression set",
  unit: "% of suite",
  series: [
    {
      name: "Share of cases",
      tone: "emerald",
      points: [
        { label: "Hard contract checks", value: 30, note: "schema, citations, refusal format" },
        { label: "Retrieval recall", value: 18, note: "answer present in context" },
        { label: "Groundedness", value: 16, note: "claims supported by cited chunks" },
        { label: "Judge: helpfulness", value: 14, note: "calibrated rubric" },
        { label: "Agent trajectory", value: 12, note: "right tools, right order, no waste" },
        { label: "Safety and injection", value: 10, note: "red-team prompts, PII" },
      ],
    },
  ],
  insight:
    "Roughly half of a good suite is deterministic code. Judges are for the fuzzy remainder, and trajectory evals are the ones teams skip and regret.",
};

const safetyRoi: BarChartSpec = {
  type: "bar",
  title: "Defense in depth: catch rate by layer",
  subtitle: "Share of prompt-injection and unsafe requests blocked at each layer, before output reaches a user",
  unit: "% blocked",
  series: [
    {
      name: "Cumulative blocked",
      tone: "rose",
      points: [
        { label: "Input length + rate cap", value: 14 },
        { label: "+ Input classifier", value: 46 },
        { label: "+ Channel separation", value: 71 },
        { label: "+ Tool permission + HITL", value: 88 },
        { label: "+ Output policy check", value: 97 },
      ],
    },
  ],
  max: 100,
  insight:
    "No single guard is enough. Each layer catches what the previous one missed; the last line is always the output check and the human sign-off on destructive actions.",
};

const driftChart: LineChartSpec = {
  type: "line",
  title: "Silent regression after a floating model alias changes",
  subtitle: "Weekly eval pass rate; nobody touched the prompt",
  unit: "% passing",
  xLabels: ["wk 1", "wk 2", "wk 3", "wk 4", "wk 5", "wk 6", "wk 7", "wk 8"],
  series: [
    { name: "Pinned model version", tone: "emerald", values: [94, 94, 93, 94, 93, 94, 93, 94] },
    { name: "Floating alias", tone: "rose", values: [94, 94, 94, 94, 82, 82, 81, 80] },
  ],
  yMax: 100,
  insight:
    "In week 5 the provider updated the alias. The pinned deployment kept passing; the floating one lost 12 points overnight with no code change. Pin the version.",
};

const evalGateChart: BarChartSpec = {
  type: "bar",
  title: "What the CI gate blocks",
  subtitle: "Regressions caught in the last quarter by the eval gate, by type",
  unit: "blocked PRs",
  series: [
    {
      name: "Regressions blocked",
      tone: "accent",
      points: [
        { label: "Prompt edit broke schema", value: 14 },
        { label: "Retrieval index regression", value: 9 },
        { label: "Agent step explosion", value: 7 },
        { label: "Unsupported claims", value: 6 },
        { label: "Safety refusal leak", value: 4 },
      ],
    },
  ],
  insight:
    "The gate is not bureaucracy; it is the only reason a Friday prompt tweak does not become Monday's incident.",
};

const chunkingChart: BarChartSpec = {
  type: "bar",
  title: "Chunking strategy vs retrieval recall@5",
  subtitle: "Same corpus, same embedder, same reranker; only the splitter changes",
  unit: "% recall@5",
  series: [
    {
      name: "Recall@5",
      tone: "emerald",
      points: [
        { label: "Fixed 512 chars", value: 54, note: "splits tables and sentences" },
        { label: "Fixed 1000 tokens", value: 61, note: "better, still mid-thought" },
        { label: "Recursive + overlap", value: 72, note: "reasonable default" },
        { label: "Semantic headings", value: 84, note: "follows document structure" },
        { label: "Semantic + rerank", value: 91, note: "best measured" },
      ],
    },
  ],
  insight:
    "Chunking is the cheapest retrieval lever you have. Splitting on document structure instead of character count lifted recall by 23 points here before any model change.",
};

export const charts: Record<string, ChartSpec> = {
  "error-taxonomy": errorTaxonomy,
  "prompt-roi": promptRoi,
  "recall-curve": recallCurve,
  "token-budget": tokenBudget,
  "agent-cost": agentCost,
  "latency-budget": latencyBudget,
  "eval-funnel": evalFunnel,
  "judge-calibration": judgeCalibration,
  "agent-reliability": agentReliability,
  "memory-tiers": memoryTiers,
  "model-router": modelRouter,
  "eval-coverage": evalCoverage,
  "safety-roi": safetyRoi,
  "drift-chart": driftChart,
  "eval-gate": evalGateChart,
  "chunking": chunkingChart,
};
