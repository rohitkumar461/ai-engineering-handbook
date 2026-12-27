import type { Module } from "../types";

export const memory: Module = {
  slug: "memory",
  no: "05",
  stage: "Stage 05",
  title: "Remember only what you must,",
  em: "then ship it",
  tagline:
    "Memory is a spectrum, not a feature you bolt on. Pick the least memory the task needs, then put the whole thing behind a runtime that survives a restart.",
  intro: [
    "This is the last gate. Memory levels, durable runs, production tracing, and reversibility: pinned prompts and models you can roll back, a rollout behind a flag, and a kill switch that works in under a minute.",
    "Then you deploy. The module finishes with the Vercel deployment path, the environment and secret rules, and the ship-readiness cheat sheet from the checklist.",
  ],
  tone: "violet",
  minutes: 48,
  gate: "Runs are traceable, resumable, and reversible; prompts and models are pinned; rollout sits behind a flag; there is a kill switch.",
  source: "The AI Engineer's Production Checklist · Stage 05 + Ship-readiness",
  quizIds: ["m5q1", "m5q2", "m5q3", "m5q4", "m5q5", "m5q6"],
  lessons: [
    {
      id: "spectrum",
      kicker: "Lesson 05.1",
      title: "Memory is a",
      em: "spectrum",
      summary:
        "Stateless, buffer, summary, retrieval, persistent. Pick the least memory the task needs, and climb only when an eval fails without it.",
      body: [
        "Memory is not a switch you turn on. It is a ladder of increasingly expensive options. Stateless remembers nothing between calls and is right for one-shot extraction and classification. Buffer keeps the recent turns for short conversations. Summary compresses history for long sessions. Retrieval queries past facts on demand, like RAG over memory. Persistent stores structured facts and entities for agents that must recall users and state across sessions.",
        "Every rung up buys capability and pays in cost, latency, complexity, and risk. Start at the lowest rung that could work, and move up only when a labelled eval shows the task fails without it. Most products need buffer or summary; very few need a full persistent memory graph.",
      ],
      flow: "memory-spectrum",
      chart: "memory-tiers",
      table: {
        head: ["Level", "What it remembers", "Reach for it when"],
        rows: [
          ["Stateless", "Nothing between calls", "One-shot tasks: extraction, classification, a single answer"],
          ["Buffer", "The recent turns", "Short conversations where only the last few messages matter"],
          ["Summary", "A compressed history", "Long sessions where the gist matters more than the transcript"],
          ["Retrieval", "Past facts on demand", "A large history you query like a corpus (RAG over memory)"],
          ["Persistent", "Structured facts, entities", "Agents that must recall users and state across sessions"],
        ],
        caption: "The five memory levels from the checklist. Pick the lowest that works.",
      },
      callout: {
        label: "Memory is a liability first",
        text: "Remembered data can be wrong, stale, or sensitive. Every level you add is data you must scope, expire, redact, and delete on request.",
        tone: "violet",
      },
      check: [
        "I can name the lowest memory level that could work for my task.",
        "I have an eval that fails without the next rung before I add it.",
      ],
      takeaways: [
        "Memory is a spectrum; choose the least the task needs.",
        "Climb a rung only when an eval proves the task fails without it.",
      ],
    },
    {
      id: "buffer-summary",
      kicker: "Lesson 05.2",
      title: "Buffer, summary, and the context",
      em: "budget",
      summary:
        "Recent turns verbatim, older turns compressed, and everything measured against the same token budget you built in Module 01.",
      body: [
        "The buffer level is simple: keep the last N turns verbatim and drop the rest. It works until the conversation outgrows the window or the user refers to something said twenty turns ago. Then you add a rolling summary: when the buffer exceeds a threshold, summarise the oldest half into a compact record and prepend it to the context.",
        "Both levels must respect the context budget. The summary is not free: it consumes tokens, can lose detail, and can be wrong. Treat the summary as untrusted derived data, keep the raw transcript in your database, and make the summarisation prompt versioned and evaluated like any other.",
      ],
      code: {
        caption: "Rolling summary that keeps the buffer inside a token budget",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from dataclasses import dataclass

@dataclass
class Conversation:
    summary: str = ""
    turns: list[dict] | None = None

    def __post_init__(self):
        self.turns = self.turns or []

    def add(self, role: str, content: str) -> None:
        self.turns.append({"role": role, "content": content})

    def context(self, max_turns: int = 6, summarise) -> list[dict]:
        if len(self.turns) <= max_turns:
            return list(self.turns)
        older = self.turns[:-max_turns]
        recent = self.turns[-max_turns:]
        # Fold the older half into the rolling summary.
        transcript = "\\n".join(f"{t['role']}: {t['content']}" for t in older)
        self.summary = summarise(self.summary, transcript)
        self.turns = recent
        messages = [{"role": "system", "content": f"Conversation so far (summary):\\n{self.summary}"}]
        messages.extend(recent)
        return messages`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `type Turn = { role: "user" | "assistant"; content: string };

export class Conversation {
  summary = "";
  turns: Turn[] = [];

  add(role: Turn["role"], content: string) {
    this.turns.push({ role, content });
  }

  async context(maxTurns: number, summarise: (prev: string, transcript: string) => Promise<string>) {
    if (this.turns.length <= maxTurns) return [...this.turns];
    const older = this.turns.slice(0, -maxTurns);
    const recent = this.turns.slice(-maxTurns);
    const transcript = older.map((t) => \`\${t.role}: \${t.content}\`).join("\\n");
    this.summary = await summarise(this.summary, transcript);
    this.turns = recent;
    return [
      { role: "system" as const, content: \`Conversation so far (summary):\\n\${this.summary}\` },
      ...recent,
    ];
  }
}`,
          },
        ],
      },
      callout: {
        label: "Keep the raw transcript",
        text: "A summary is lossy by design. Store the full transcript in your database so you can rebuild the summary with a better prompt later and answer 'what did the user actually say'.",
        tone: "sky",
      },
      check: [
        "My conversation context respects the same token budget as every other channel.",
        "The raw transcript is stored even when a summary is used.",
      ],
      takeaways: [
        "Buffer keeps recent turns; summary compresses older ones inside the budget.",
        "Summaries are derived, untrusted, and versioned like any other prompt.",
      ],
    },
    {
      id: "durable",
      kicker: "Lesson 05.3",
      title: "Durable runs: checkpoint, resume,",
      em: "idempotent",
      summary:
        "Long runs use a durable runtime. State is checkpointed, runs are resumable, retries are idempotent. A restart does not lose the job.",
      body: [
        "Serverless functions get recycled. A long agent run that keeps state only in memory loses everything when the process restarts, and a user who waited two minutes gets a blank screen. A durable runtime checkpoints state after every step, so a run can resume from the last completed step after a restart, a deploy, or a timeout.",
        "The checklist's DURABLE rule has three parts: state is checkpointed, runs are resumable, and retries are idempotent. Checkpointing is writing the run state to a store after each step. Resuming is loading that state and continuing. Idempotency — which you built into tools in Module 03 — is what makes resuming safe.",
      ],
      code: {
        caption: "Checkpointed run that resumes from the last completed step",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from dataclasses import asdict, dataclass, field

@dataclass
class RunRecord:
    run_id: str
    task: str
    step: int = 0
    messages: list[dict] = field(default_factory=list)
    status: str = "running"   # running | done | stopped | failed

class RunStore:
    def save(self, run: RunRecord) -> None: ...
    def load(self, run_id: str) -> RunRecord | None: ...

def run_durable(run_id: str, task: str, store: RunStore, step_fn, caps) -> RunRecord:
    run = store.load(run_id) or RunRecord(run_id=run_id, task=task)
    if run.status == "done":
        return run
    while run.status == "running":
        if run.step >= caps.max_steps:
            run.status = "stopped"
            break
        try:
            outcome = step_fn(run)          # uses idempotent tools
        except TransientError:
            store.save(run)                 # checkpoint before raising
            raise
        run.messages = outcome.messages
        run.step += 1
        run.status = "done" if outcome.final else "running"
        store.save(run)                     # checkpoint after every step
    return run`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `type RunRecord = {
  runId: string;
  task: string;
  step: number;
  messages: Message[];
  status: "running" | "done" | "stopped" | "failed";
};

export async function runDurable(
  runId: string,
  task: string,
  store: RunStore,
  stepFn: (run: RunRecord) => Promise<StepOutcome>,
  maxSteps: number,
): Promise<RunRecord> {
  const run = (await store.load(runId)) ?? { runId, task, step: 0, messages: [], status: "running" };
  if (run.status === "done") return run;

  while (run.status === "running") {
    if (run.step >= maxSteps) {
      run.status = "stopped";
      await store.save(run);
      break;
    }
    try {
      const outcome = await stepFn(run); // tools are idempotent
      run.messages = outcome.messages;
      run.step += 1;
      run.status = outcome.final ? "done" : "running";
      await store.save(run); // checkpoint after every step
    } catch (err) {
      await store.save(run); // checkpoint before rethrowing
      throw err;
    }
  }
  return run;
}`,
          },
        ],
      },
      callout: {
        label: "Checkpoint after every step, not at the end",
        text: "A checkpoint at the end is a log. A checkpoint after each step is a resume point. The difference shows up the first time a provider times out on step four of six.",
        tone: "violet",
      },
      check: [
        "My long runs persist state after every step.",
        "Killing the process mid-run and restarting resumes from the last completed step.",
      ],
      takeaways: [
        "Durable runs checkpoint after every step and resume from the last one.",
        "Idempotent tools make resuming safe.",
      ],
    },
    {
      id: "observe",
      kicker: "Lesson 05.4",
      title: "Observe in production: the same tracing, plus",
      em: "alerts",
      summary:
        "The tracing you built for evals runs in production, with cost and latency monitoring and alerts on spikes.",
      body: [
        "The trace store you built in Module 04 is also your production observability. The checklist asks for the same tracing in production, plus cost and latency monitoring and alerts on spikes. Dashboards are for humans at 10am; alerts are for the 3am failure you cannot watch.",
        "Alert on the things that actually go wrong: error rate above baseline, p95 latency above budget, cost per task above threshold, fallback rate spike, refusal rate spike, and judge score drop on a live sample. Each alert should link to a filtered trace view so the responder starts from evidence.",
      ],
      chart: "latency-budget",
      points: [
        {
          label: "OBSERVE",
          text: "The same tracing you built for evals runs in production, with cost and latency monitoring and alerts on spikes.",
        },
        {
          label: "ALERT ON RATES",
          text: "Error rate, fallback rate, refusal rate, cost per task, p95 latency. Rates catch incidents that averages hide.",
        },
        {
          label: "LINK TO TRACES",
          text: "Every alert carries a filtered trace link and the deploy or prompt version that last changed.",
        },
        {
          label: "SAMPLE FOR QUALITY",
          text: "Run the judge on a live sample each day and alert if the rolling score drops below the calibrated band.",
        },
      ],
      callout: {
        label: "Alerts are part of the feature",
        text: "If a prompt change causes a silent quality drop, only a scheduled eval or a live judge alert will catch it. Nobody reads dashboards at 3am.",
        tone: "amber",
      },
      check: [
        "Production emits the same trace records as the eval harness.",
        "There are alerts for error rate, cost per task, p95 latency, and fallback spikes.",
      ],
      takeaways: [
        "Eval tracing and production observability are the same pipeline.",
        "Alert on rates and spikes, and link each alert to trace evidence.",
      ],
    },
    {
      id: "reversible",
      kicker: "Lesson 05.5",
      title: "Reversible by design: flag, rollback, kill",
      em: "switch",
      summary:
        "Prompts and model versions are pinned so you can roll back, rollout sits behind a flag, and there is a kill switch.",
      body: [
        "The REVERSIBLE rule is the last gate and the one that decides whether an incident is a footnote or a postmortem. Prompts and model versions are pinned so a rollback is a config change. The rollout sits behind a feature flag so you can turn the new behaviour on for 1% and off for everyone in seconds. And there is a kill switch: a single control that disables the AI feature and falls back to the non-AI path.",
        "Rehearse it. Roll back a prompt in staging and time it. Toggle the flag off and confirm the fallback UI works. A kill switch nobody has ever pulled is not a kill switch; it is a hope.",
      ],
      flow: "deploy-pipeline",
      points: [
        {
          label: "REVERSIBLE",
          text: "Prompts and model versions are pinned so you can roll back, rollout sits behind a flag, and there is a kill switch.",
        },
        {
          label: "ROLLBACK < 1 MIN",
          text: "Rolling back the prompt or model should be a config change or a flag toggle, not a code deploy. Time it and write the number down.",
        },
        {
          label: "CANARY ROLLOUT",
          text: "New prompt or model goes to 1-5% of traffic behind a flag, with the eval gate and live metrics watched before full rollout.",
        },
        {
          label: "KILL SWITCH",
          text: "One flag disables the AI path and routes to the deterministic fallback. It is tested in staging on every release.",
        },
      ],
      code: {
        caption: "Config-driven rollback and a kill switch the request path honours",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from dataclasses import dataclass

@dataclass(frozen=True)
class AIConfig:
    enabled: bool = True
    prompt_version: str = "support_answer@v3"
    model_id: str = "gpt-4.1-mini-2025-04-14"
    rollout_percent: int = 100

def resolve_config(flags, user_id: str) -> AIConfig:
    base = flags.get("ai_config") or AIConfig()
    if not flags.get("ai_enabled", True):
        return AIConfig(enabled=False)   # kill switch
    if base.rollout_percent < 100:
        bucket = hash(user_id) % 100
        if bucket >= base.rollout_percent:
            # Control arm: use the previous pinned version, not the new one.
            return AIConfig(
                enabled=True,
                prompt_version=flags.get("previous_prompt_version", "support_answer@v2"),
                model_id=flags.get("previous_model_id", base.model_id),
                rollout_percent=100,
            )
    return base

def handle(request, user_id: str, flags):
    cfg = resolve_config(flags, user_id)
    if not cfg.enabled:
        return deterministic_fallback(request)   # non-AI path still works
    return call_model(request, prompt_version=cfg.prompt_version, model_id=cfg.model_id)`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `type AIConfig = {
  enabled: boolean;
  promptVersion: string;
  modelId: string;
  rolloutPercent: number;
};

export function resolveConfig(flags: Flags, userId: string): AIConfig {
  const base: AIConfig = flags.aiConfig ?? {
    enabled: true,
    promptVersion: "support_answer@v3",
    modelId: "gpt-4.1-mini-2025-04-14",
    rolloutPercent: 100,
  };
  if (!flags.aiEnabled) return { ...base, enabled: false }; // kill switch
  if (base.rolloutPercent < 100) {
    const bucket = hashToBucket(userId);
    if (bucket >= base.rolloutPercent) {
      return {
        ...base,
        promptVersion: flags.previousPromptVersion ?? "support_answer@v2",
        modelId: flags.previousModelId ?? base.modelId,
      };
    }
  }
  return base;
}

export async function handle(request: Request, userId: string, flags: Flags) {
  const cfg = resolveConfig(flags, userId);
  if (!cfg.enabled) return deterministicFallback(request); // non-AI path
  return callModel(request, cfg);
}`,
          },
        ],
      },
      callout: {
        label: "Roll back in under a minute",
        text: "The checklist's red flag is blunt: if you cannot roll back the last prompt change in under a minute, you are not ready. Rehearse it before launch, not during the incident.",
        tone: "rose",
      },
      check: [
        "Rolling back a prompt is a config or flag change, not a deploy.",
        "I have toggled the kill switch in staging and seen the fallback work.",
      ],
      takeaways: [
        "Pin prompts and models so rollback is a config change.",
        "Roll out behind a flag and keep a tested kill switch to the non-AI path.",
      ],
    },
    {
      id: "deploy",
      kicker: "Lesson 05.6",
      title: "Deploy on Vercel without shipping a",
      em: "leak",
      summary:
        "Secrets stay server-side, routes use the runtime that fits their duration, and every deploy has a preview with the eval gate attached.",
      body: [
        "Vercel is a natural home for the UI and the API routes around the model. The rules are the ones you would apply anywhere: no API keys in the browser, no secrets in NEXT_PUBLIC_ variables, and every model call on the server. Streaming responses use the edge or Node runtime that matches your provider SDK; long agent runs use a durable queue rather than a request that outlives the function.",
        "Set the environment variables per environment in the Vercel project, pin the prompt version and model id in config, and use preview deployments for review. The eval gate lives in CI on the pull request; the preview is where a human reads the diff and the traces. Ship-readiness is the cheat sheet: five gates, six red flags.",
      ],
      chart: "eval-gate",
      table: {
        head: ["Concern", "Rule", "Vercel mechanism"],
        rows: [
          ["Secrets", "Server-only env vars; never NEXT_PUBLIC_", "Project environment variables per environment"],
          ["Streaming", "Stream tokens; keep TTFT under budget", "Route handlers / streaming responses"],
          ["Long runs", "Do not outlive the function; use a queue", "Background jobs + durable store"],
          ["Prompt/model pin", "Config, not code, so rollback is instant", "Environment variables / flags"],
          ["Rollout", "Preview deployment, then canary behind flag", "Preview deployments + edge config"],
          ["Kill switch", "One flag disables the AI path", "Edge config / feature flag service"],
        ],
        caption: "How the checklist maps onto a Vercel deployment.",
      },
      code: {
        caption: "A Vercel route handler that keeps the key server-side and returns typed errors",
        tabs: [
          {
            label: "TypeScript · app/api/answer/route.ts",
            lang: "typescript",
            code: `import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 30;

const Body = z.object({ question: z.string().min(1).max(4000) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_input", details: parsed.error.flatten() }, { status: 400 });
  }
  if (!process.env.AI_ENABLED || process.env.AI_ENABLED === "false") {
    return NextResponse.json({ error: "disabled", message: "AI features are temporarily off." }, { status: 503 });
  }
  try {
    const result = await answerQuestion(parsed.data.question, {
      promptVersion: process.env.PROMPT_VERSION ?? "support_answer@v3",
      modelId: process.env.MODEL_ID ?? "gpt-4.1-mini-2025-04-14",
      apiKey: process.env.OPENAI_API_KEY!, // server-only, never NEXT_PUBLIC_
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(JSON.stringify({ event: "answer_failed", message: String(err) }));
    return NextResponse.json({ error: "unavailable", message: "Please try again shortly." }, { status: 503 });
  }
}`,
          },
          {
            label: "vercel.json",
            lang: "json",
            code: `{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "framework": "nextjs",
  "regions": ["iad1"],
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "no-store" },
        { "key": "X-Content-Type-Options", "value": "nosniff" }
      ]
    }
  ]
}`,
          },
          {
            label: ".env.example",
            lang: "bash",
            code: `# Server-only. Never prefix with NEXT_PUBLIC_.
OPENAI_API_KEY=
PROMPT_VERSION=support_answer@v3
MODEL_ID=gpt-4.1-mini-2025-04-14
AI_ENABLED=true
# Trace store / database
DATABASE_URL=
# Feature flag provider (optional)
FLAGS_SECRET=`,
          },
        ],
      },
      callout: {
        label: "The red flags",
        text: "A malformed model response can crash a request. Nobody has measured retrieval quality. An agent can take a destructive action without a human. There is no eval that would catch the regression you are about to ship. You cannot roll back the last prompt change in under a minute.",
        tone: "rose",
      },
      check: [
        "No API key or secret is exposed to the browser or in NEXT_PUBLIC_ variables.",
        "The kill switch, prompt rollback, and flag rollout are all tested in staging.",
      ],
      takeaways: [
        "Secrets server-side, typed errors, pinned config, preview deploys.",
        "Ship-readiness is five gates and six red flags you can check in a minute.",
      ],
    },
  ],
  lab: {
    title: "Lab 05 · Make it durable, observable, and reversible",
    brief:
      "Put your system behind a durable run store, add production alerts, wire a kill switch and a flag-based rollout, and deploy it to Vercel with a preview and a tested rollback.",
    steps: [
      {
        title: "Choose the lowest memory level",
        text: "Write down which memory level your task needs and the eval that fails without it. Implement only that level.",
      },
      {
        title: "Checkpoint the run",
        text: "Persist run state after every step. Kill the process mid-run, restart, and confirm it resumes from the last completed step without repeating side effects.",
      },
      {
        title: "Alert on rates",
        text: "Emit traces in production and add alerts for error rate, fallback rate, p95 latency, and cost per task. Link each alert to a trace filter.",
      },
      {
        title: "Rehearse reversibility",
        text: "Roll back a prompt version, toggle a rollout flag from 5% to 0%, and pull the kill switch. Time each and write the numbers in the README.",
      },
      {
        title: "Deploy and verify",
        text: "Deploy to Vercel with server-only secrets, open the preview, and run the ship-readiness checklist against the live URL. Fix anything that fails before you call it shipped.",
      },
    ],
  },
};
