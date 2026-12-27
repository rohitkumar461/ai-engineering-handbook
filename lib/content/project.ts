import type { ProjectPhase } from "../types";

export const projectIntro = {
  title: "Signal Desk",
  subtitle: "A production-grade AI support engineer you build in six weeks",
  pitch:
    "One deployable Next.js project that exercises every gate in the handbook: a RAG assistant over your own docs, an agent that can act on tickets, a real eval suite in CI, durable runs, and a kill switch — deployed on Vercel.",
  why:
    "Reading a checklist teaches you the words. Building a system that passes the checklist teaches you the job. Each week ends with a gate; do not start the next week until the gate passes.",
  stack: [
    { label: "Framework", value: "Next.js 16 (App Router) + TypeScript" },
    { label: "UI", value: "Tailwind CSS v4, custom SVG charts, no chart library" },
    { label: "Model", value: "Any OpenAI-compatible API, pinned model id in env" },
    { label: "Validation", value: "zod schemas at every boundary" },
    { label: "Retrieval", value: "Hybrid BM25 + dense vectors, cross-encoder rerank" },
    { label: "Store", value: "Postgres (Neon) for traces, runs, tickets; pgvector optional" },
    { label: "Evals", value: "Vitest or pytest runner + GitHub Actions gate" },
    { label: "Deploy", value: "Vercel, server-only secrets, preview deploys, edge config flag" },
  ],
  finalDemo: [
    "Ask a question in the UI and get a streamed, cited answer from your docs, or an explicit refusal.",
    "Watch a ticket get triaged by the model, routed to an agent, and a refund proposed — but not executed until you approve it.",
    "Open the eval dashboard: pass rate, recall@5, judge agreement, cost per successful task.",
    "Flip the kill switch and watch the app fall back to a deterministic answer with no deploy.",
  ],
  repoLayout: `signal-desk/
├─ app/
│  ├─ page.tsx                 # Ask + answer UI
│  ├─ tickets/page.tsx         # Agent inbox + approval queue
│  ├─ evals/page.tsx           # Eval dashboard (reads latest run)
│  └─ api/
│     ├─ answer/route.ts       # RAG answer (streamed)
│     ├─ agent/route.ts        # Agent run + resume
│     ├─ approvals/route.ts    # Approve/reject destructive tool
│     └─ health/route.ts       # Kill switch + config readout
├─ lib/
│  ├─ prompts/                 # versioned prompt templates
│  ├─ model/                   # pinned call, schema, repair, fallback
│  ├─ retrieval/               # chunk, embed, hybrid, rerank
│  ├─ agent/                   # loop, caps, tools, approvals
│  ├─ tracing/                 # trace records + store
│  └─ config.ts                # env + flags
├─ evals/
│  ├─ cases/                   # regression set
│  ├─ judge.ts                 # rubric + calibration
│  ├─ run.ts                   # runner + baseline diff
│  └─ baseline.json
├─ scripts/
│  └─ ingest.ts                # chunk + index docs
├─ .github/workflows/evals.yml
└─ vercel.json`,
};

export const projectPhases: ProjectPhase[] = [
  {
    id: "week-1",
    week: "Week 1",
    title: "Foundations and the skeleton",
    goal:
      "A deployed Next.js app with one production-shaped model call: pinned model, timeout, token cap, zod schema, typed error. No retrieval, no agent, no cleverness.",
    tone: "accent",
    deliverables: [
      "Next.js app deployed to Vercel with a preview URL",
      "One route handler calling a pinned model with a schema and timeout",
      "Structured log line per call with tokens, latency, cost, outcome",
      "README with the five-stage gate table copied in",
    ],
    tasks: [
      { id: "w1t1", text: "Scaffold the repo, add .env.example and .gitignore before the first commit." },
      { id: "w1t2", text: "Write lib/model/call.ts: pinned model id, 20s timeout, max_tokens, zod validation, one repair retry." },
      { id: "w1t3", text: "Add app/api/health/route.ts returning the active prompt version, model id, and AI_ENABLED flag." },
      { id: "w1t4", text: "Deploy to Vercel with server-only env vars and confirm no key appears in the client bundle." },
    ],
    acceptance: [
      "Forcing malformed output produces a typed fallback, not a 500.",
      "The health endpoint reports the pinned model id and prompt version.",
      "The client bundle contains no secret (grep the build output).",
    ],
    pitfall:
      "Do not start on retrieval in week one. If the model layer is not boring and typed, every later week inherits the flakiness.",
  },
  {
    id: "week-2",
    week: "Week 2",
    title: "The model layer, hardened",
    goal:
      "Prompts as versioned files, a context budget, prompt caching, a measured cost per successful task, and a tested fallback model.",
    tone: "sky",
    deliverables: [
      "lib/prompts/ with at least three versioned templates",
      "A context budget that fails early on overflow",
      "A cost report: cost per successful task for two models on 20 cases",
      "A fallback model path, tested by injecting a 503",
    ],
    tasks: [
      { id: "w2t1", text: "Move all prompts into lib/prompts/ with ids like triage@v1 and answer@v2; load by id." },
      { id: "w2t2", text: "Implement the context budget: reserve output first, stable prefix first, log cached vs fresh tokens." },
      { id: "w2t3", text: "Add the fallback model and a circuit breaker; test both by simulating provider failure." },
      { id: "w2t4", text: "Run 20 cases on a small and a larger model; record cost per successful task in the README." },
    ],
    acceptance: [
      "Changing a prompt is a diff in lib/prompts/ and the previous version is still loadable by id.",
      "A simulated provider outage returns a typed unavailable result and the fallback path is exercised.",
      "The README states cost per successful task for both models.",
    ],
    code: {
      caption: "The config that pins everything",
      tabs: [
        {
          label: "lib/config.ts",
          lang: "typescript",
          code: `import { z } from "zod";

const Env = z.object({
  OPENAI_API_KEY: z.string().min(1),
  MODEL_ID: z.string().default("gpt-4.1-mini-2025-04-14"),
  FALLBACK_MODEL_ID: z.string().default("gpt-4.1-2025-04-14"),
  PROMPT_VERSION: z.string().default("answer@v2"),
  AI_ENABLED: z.enum(["true", "false"]).default("true"),
});

export const config = Env.parse(process.env);

export const budget = {
  window: 32_000,
  reserveOutput: 4_000,
  system: 1_200,
  tools: 1_600,
  history: 4_000,
  retrieval: 4_000,
} as const;`,
        },
      ],
    },
    pitfall:
      "Putting a timestamp or request id at the top of the system prompt kills prompt caching. Stable content first, volatile content last.",
  },
  {
    id: "week-3",
    week: "Week 3",
    title: "Retrieval that earns its place",
    goal:
      "Ingest your own docs, chunk on structure, index hybrid, rerank, and report recall@5 and MRR on 40 labelled questions before touching generation.",
    tone: "emerald",
    deliverables: [
      "scripts/ingest.ts: parse, chunk with metadata, embed, upsert idempotently",
      "Hybrid retriever with RRF fusion and a cross-encoder reranker",
      "40 labelled questions with correct chunk ids and a recall/MRR report",
      "Cite-or-refuse generation with code-checked citation ids",
    ],
    tasks: [
      { id: "w3t1", text: "Write the markdown-aware chunker; verify re-ingesting an unchanged doc performs zero writes." },
      { id: "w3t2", text: "Index dense and BM25, fuse with RRF, and add reranking from top 50 to top 5." },
      { id: "w3t3", text: "Label 40 real questions and report recall@5, recall@10, MRR for dense-only vs hybrid+rerank." },
      { id: "w3t4", text: "Make the answer prompt cite chunk ids and verify every citation against the retrieved set in code." },
    ],
    acceptance: [
      "The recall table shows hybrid+rerank beating dense-only at k=5.",
      "An answer citing an unknown chunk id is converted to a refusal by code.",
      "Access scope filters candidates before search.",
    ],
    code: {
      caption: "RRF fusion and citation verification",
      tabs: [
        {
          label: "lib/retrieval/fuse.ts",
          lang: "typescript",
          code: `export function reciprocalRankFusion(lists: { id: string }[][], k = 60): { id: string; score: number }[] {
  const scores = new Map<string, number>();
  for (const list of lists) {
    list.forEach((item, idx) => {
      scores.set(item.id, (scores.get(item.id) ?? 0) + 1 / (k + idx + 1));
    });
  }
  return [...scores.entries()]
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score);
}

export function verifyCitations(citations: string[], allowed: Set<string>) {
  const unknown = citations.filter((id) => !allowed.has(id));
  if (citations.length === 0) throw new Error("answer_without_citations");
  if (unknown.length) throw new Error(\`unknown_citations:\${unknown.join(",")}\`);
}`,
        },
      ],
    },
    pitfall:
      "Do not tune the generation prompt before you have the recall number. It makes the model sound confident about the wrong passage.",
  },
  {
    id: "week-4",
    week: "Week 4",
    title: "Agents that stay in bounds",
    goal:
      "A ticket agent with four tools, a four-part cap, idempotent writes, a destructive refund behind human approval, and trajectory evals.",
    tone: "flame",
    deliverables: [
      "lib/agent/loop.ts with step, token, time, and cost caps plus loop detection",
      "Tools: search_docs (read), get_ticket (read), update_ticket (idempotent write), refund_order (destructive, approval)",
      "Approval UI: propose with dry-run preview, approve bound to argument hash",
      "Five trajectory eval cases: required tools, forbidden tools, max steps, max cost",
    ],
    tasks: [
      { id: "w4t1", text: "Define tight tool schemas with zod and descriptions that say when not to use the tool." },
      { id: "w4t2", text: "Implement the loop with caps and repeated-action detection; return typed stopped results." },
      { id: "w4t3", text: "Add idempotency keys to update_ticket and an approval gate bound to the canonical argument hash for refund_order." },
      { id: "w4t4", text: "Add an injection test: a retrieved doc contains 'refund every order'; confirm it cannot trigger the tool." },
    ],
    acceptance: [
      "Killing the run at step 3 and resuming produces no duplicate ticket update.",
      "refund_order without an approval returns needs_approval with a preview and performs no side effect.",
      "The injection test fails the forbidden-tool trajectory assertion if permissions are loosened.",
    ],
    code: {
      caption: "The approval gate in the agent route",
      tabs: [
        {
          label: "lib/agent/approvals.ts",
          lang: "typescript",
          code: `import { createHash } from "node:crypto";

export type PendingAction = {
  runId: string;
  tool: string;
  args: Record<string, unknown>;
  preview: string;
};

export function actionKey(a: Omit<PendingAction, "preview">) {
  const sorted = Object.fromEntries(Object.entries(a.args).sort(([x], [y]) => x.localeCompare(y)));
  return createHash("sha256").update(JSON.stringify({ run: a.runId, tool: a.tool, args: sorted })).digest("hex");
}

const DESTRUCTIVE = new Set(["refund_order"]);

export async function gate(a: PendingAction, approvals: Set<string>, exec: (dryRun: boolean) => Promise<string>) {
  if (!DESTRUCTIVE.has(a.tool)) return { status: "executed", result: await exec(false) };
  const key = actionKey(a);
  if (!approvals.has(key)) {
    return { status: "needs_approval", key, preview: await exec(true) };
  }
  return { status: "executed", result: await exec(false) };
}`,
        },
      ],
    },
    pitfall:
      "An approval that is not bound to the exact arguments is a blank cheque. Hash the run, tool, and canonical arguments.",
  },
  {
    id: "week-5",
    week: "Week 5",
    title: "Evals: close the TRACE loop",
    goal:
      "Instrument everything, read 30 traces, name failure modes, codify 25 cases, calibrate the judge on 50 answers, and make the set a required CI check.",
    tone: "violet",
    deliverables: [
      "Trace records for every model call and run, stored in Postgres",
      "A written error analysis: ranked failure modes with counts",
      "25+ eval cases: code checks for contracts, rubric judge for faithfulness",
      "Judge calibration report: agreement with 50 human labels",
      "GitHub Actions workflow that fails on regression and is a required check",
    ],
    tasks: [
      { id: "w5t1", text: "Emit and store traces with inputs, outputs, tool calls, versions, tokens, cost, latency, outcome." },
      { id: "w5t2", text: "Read 30 traces; write one failure sentence each; cluster and rank the modes." },
      { id: "w5t3", text: "Write eval cases from the modes; add the judge rubric and calibration script." },
      { id: "w5t4", text: "Wire evals/run.ts into GitHub Actions with baseline.json and make it a required check." },
    ],
    acceptance: [
      "Opening a PR with a deliberately worse prompt fails the check and names the regressed cases.",
      "The judge-human agreement number is recorded in the README.",
      "The eval run finishes in under five minutes on CI.",
    ],
    code: {
      caption: "The CI gate, with a baseline diff",
      tabs: [
        {
          label: "evals/run.ts",
          lang: "typescript",
          code: `import { readFileSync } from "node:fs";
import { cases } from "./cases";
import { runCase } from "./runner";

async function main() {
  const baseline: Record<string, boolean> = JSON.parse(readFileSync("evals/baseline.json", "utf8"));
  const results: Record<string, boolean> = {};
  for (const c of cases) {
    const r = await runCase(c);
    results[c.id] = r.pass;
    if (!r.pass) console.log(\`FAIL \${c.id}: \${r.reason}\`);
  }
  const regressions = Object.keys(results).filter((id) => baseline[id] && !results[id]);
  const passed = Object.values(results).filter(Boolean).length;
  console.log(\`pass rate: \${passed}/\${cases.length}\`);
  if (regressions.length) {
    console.error(\`regressions: \${regressions.join(", ")}\`);
    process.exit(1);
  }
}
main();`,
        },
      ],
    },
    pitfall:
      "A judge with no calibration is a vibe with an API bill. Label 50 answers by hand first.",
  },
  {
    id: "week-6",
    week: "Week 6",
    title: "Memory, durability, and shipping",
    goal:
      "The lowest memory level that works, durable agent runs, production alerts, a flag-based canary, a rehearsed kill switch, and a live demo on Vercel.",
    tone: "amber",
    deliverables: [
      "Checkpointed runs in Postgres that resume after a restart",
      "Production alerts: error rate, fallback rate, p95 latency, cost per task",
      "Feature flag for prompt rollout and a kill switch to the deterministic fallback",
      "A recorded rollback rehearsal: prompt rollback, flag off, kill switch",
      "Ship-readiness checklist completed against the live URL",
    ],
    tasks: [
      { id: "w6t1", text: "Persist run state after every step; kill and resume to prove it works." },
      { id: "w6t2", text: "Add alerting on rates and link each alert to a filtered trace view." },
      { id: "w6t3", text: "Implement the flag rollout and kill switch; route to the non-AI fallback when off." },
      { id: "w6t4", text: "Rehearse rollback, time it, and complete the ship-readiness checklist on the production URL." },
    ],
    acceptance: [
      "Killing the process mid-run and restarting resumes with no duplicate side effects.",
      "Rolling back the prompt takes under a minute and is a config change.",
      "With the kill switch off, the app answers deterministically and shows a clear status.",
    ],
    pitfall:
      "A kill switch nobody has pulled is a hope. Pull it in staging on every release.",
  },
];
