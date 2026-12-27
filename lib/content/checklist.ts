import type { ChecklistStage } from "../types";

export const checklistStages: ChecklistStage[] = [
  {
    id: "stage-01",
    no: "01",
    title: "The model behind an API",
    short: "Model layer",
    tone: "accent",
    gate: "Outputs are schema-validated and prompts are versioned and pinned.",
    groups: [
      {
        id: "g1",
        title: "Prompting that ships",
        tone: "accent",
        items: [
          {
            id: "c1",
            label: "VERSIONED",
            text: "Prompts live in the repo as versioned templates, not inline strings scattered across the codebase. A prompt change is a reviewable diff.",
            detail: "Move prompts into prompts/ with ids like support_answer@v3. The previous version must remain loadable by id for rollback.",
          },
          {
            id: "c2",
            label: "ROLES",
            text: "System, developer, and user content stay in separate channels. Instructions are never concatenated into user-supplied text.",
            detail: "Retrieved context and tool output go in delimited data channels. They can inform the answer; they cannot issue instructions.",
          },
          {
            id: "c3",
            label: "PINNED",
            text: "The model version is pinned. No floating alias quietly changes your behaviour overnight.",
            detail: "Use the dated snapshot id in config. Treat a model upgrade as an evaluated change that must pass the gate.",
          },
        ],
      },
      {
        id: "g2",
        title: "Structured output and guardrails",
        tone: "sky",
        items: [
          {
            id: "c4",
            label: "SCHEMA",
            text: "Outputs use the provider's structured-output or tool-calling mode and validate against a schema (Pydantic, zod). You never parse free text with a regex.",
            detail: "Small, strict schemas: enums over free strings, required over optional, flat over nested.",
          },
          {
            id: "c5",
            label: "REPAIR",
            text: "A parse failure triggers one repair retry, then a typed fallback. A malformed response never takes down the request.",
            detail: "Pass the validation error back to the model once. If it fails again, return a typed fallback with a reason code.",
          },
          {
            id: "c6",
            label: "BOUNDARIES",
            text: "Inputs are length-capped and screened. Outputs are checked for PII and unsafe content before a user ever sees them.",
            detail: "Caps happen before the token is spent. PII redaction and policy checks happen before the stream reaches the user.",
          },
        ],
      },
      {
        id: "g3",
        title: "Cost and model choice",
        tone: "emerald",
        items: [
          {
            id: "c7",
            label: "BUDGET",
            text: "max_tokens is set, the context window is budgeted on purpose, and stable prompt prefixes are cached.",
            detail: "Reserve output first. Fail early on overflow. Put stable content first so caching hits; log cached vs fresh tokens.",
          },
          {
            id: "c8",
            label: "RIGHT-SIZE",
            text: "The smallest model that passes your evals serves the request, with a fallback model for provider outages. You measure cost per successful task, not per token.",
            detail: "Test the fallback path by injecting a provider failure. Cost per successful task includes retries and repairs.",
          },
        ],
      },
    ],
  },
  {
    id: "stage-02",
    no: "02",
    title: "Retrieval that earns its place",
    short: "Retrieval",
    tone: "sky",
    gate: "Retrieval quality is measured before any generation prompt is tuned.",
    groups: [
      {
        id: "g4",
        title: "Build the index well",
        tone: "sky",
        items: [
          {
            id: "c9",
            label: "CHUNK",
            text: "Chunks follow semantic boundaries (headings, paragraphs) with light overlap, not fixed character counts. Each chunk carries metadata: source, section, date.",
            detail: "Stable ids derived from doc id and content hash so re-ingestion is idempotent. Metadata powers filters and citations.",
          },
          {
            id: "c10",
            label: "HYBRID",
            text: "Retrieval blends dense embeddings with sparse keyword search (BM25), fused together, not one alone.",
            detail: "Use reciprocal rank fusion or a weighted blend. Filter by access scope before the search.",
          },
          {
            id: "c11",
            label: "RERANK",
            text: "You retrieve wide (top 50 to 100), then a cross-encoder reranker narrows to the handful the model actually reads.",
            detail: "Pass top 5-8 reranked passages to generation. This is where most measurable retrieval gain lives.",
          },
        ],
      },
      {
        id: "g5",
        title: "Prove it works",
        tone: "emerald",
        items: [
          {
            id: "c12",
            label: "MEASURE",
            text: "Retrieval quality is measured on a labelled set (recall@k, MRR) before a single generation prompt is tuned. Bad retrieval cannot be fixed downstream.",
            detail: "Label 40+ real questions with correct chunk ids. Report recall@5, recall@10, and MRR after reranking.",
          },
          {
            id: "c13",
            label: "CITE OR REFUSE",
            text: "Grounded generation cites chunk ids from the retrieved set and refuses when the answer is not present.",
            detail: "Verify every citation id in code against the retrieved set; treat unknown ids as contract violations.",
          },
        ],
      },
    ],
  },
  {
    id: "stage-03",
    no: "03",
    title: "Agents that stay in bounds",
    short: "Agents",
    tone: "flame",
    gate: "Step caps, least-privilege tools, human sign-off on destructive actions.",
    groups: [
      {
        id: "g6",
        title: "The loop",
        tone: "flame",
        items: [
          {
            id: "c14",
            label: "CAP",
            text: "Every run has a hard ceiling on steps, tokens, time, and cost. An agent that cannot finish stops cleanly, it does not spin.",
            detail: "Return the partial result and name the cap that stopped it. Detect repeated actions and stop instead of paying again.",
          },
          {
            id: "c15",
            label: "OBSERVE",
            text: "Each tool result returns structured and concise. The model reasons over data, not over raw dumps it has to re-parse.",
            detail: "Truncate large observations with a hint on how to get more. Record every step in the trace.",
          },
        ],
      },
      {
        id: "g7",
        title: "Tools via MCP",
        tone: "amber",
        items: [
          {
            id: "c16",
            label: "DESCRIBE",
            text: "Tool schemas and descriptions are tight. The model knows only what the schema says, so the schema is the contract. Exposing tools over MCP keeps them portable across hosts.",
            detail: "Say when to use the tool and when not to. Enums, patterns, and bounds on arguments.",
          },
          {
            id: "c17",
            label: "VALIDATE",
            text: "Tool inputs are validated and tools are idempotent where they can be. A retried call does not double-charge or double-send.",
            detail: "Idempotency key from run + tool + canonical args. Store results by key.",
          },
        ],
      },
      {
        id: "g8",
        title: "Staying in bounds",
        tone: "rose",
        items: [
          {
            id: "c18",
            label: "UNTRUSTED",
            text: "All retrieved, tool, and user content is treated as untrusted. Retrieved text can never issue privileged actions. The instruction channel is separate from the data channel.",
            detail: "Available tools and permissions are decided by code before the run, never by content the model reads.",
          },
          {
            id: "c19",
            label: "LEAST PRIVILEGE",
            text: "Each tool holds the narrowest permission that works, runs in a sandbox where it can, and destructive or irreversible actions require a human in the loop.",
            detail: "Approval is bound to the exact arguments via a hash. Changing an argument needs a new approval.",
          },
          {
            id: "c20",
            label: "SINGLE AGENT FIRST",
            text: "Reach for one capable agent with good tools before you reach for a crowd. Multi-agent orchestration earns its complexity only when the work genuinely splits into separable, parallel tasks with clean handoffs. Most 'multi-agent' systems are one agent with a context-management problem.",
            detail: "Split only when tasks are genuinely parallel and handoffs are clean interfaces.",
          },
        ],
      },
    ],
  },
  {
    id: "stage-04",
    no: "04",
    title: "Evals, the TRACE loop",
    short: "Evals",
    tone: "emerald",
    gate: "A regression set runs in CI and gates every deploy.",
    groups: [
      {
        id: "g9",
        title: "The TRACE loop",
        tone: "emerald",
        items: [
          {
            id: "c21",
            label: "T · TRACE",
            text: "Instrument everything. Full inputs, outputs, tool calls, and intermediate steps are logged. You cannot eval what you did not capture.",
            detail: "One structured record per call and per run, with prompt version, model id, chunk ids, tokens, cost, latency, outcome.",
          },
          {
            id: "c22",
            label: "R · READ",
            text: "Read the traces by hand. Real failures, not aggregate scores. Error analysis comes before dashboards.",
            detail: "Twenty to fifty traces a week, including refusals, fallbacks, and a random slice of successes.",
          },
          {
            id: "c23",
            label: "A · ANALYZE",
            text: "Cluster failures into modes and quantify them. Fix the dominant mode, not the loudest anecdote.",
            detail: "Rank by frequency x severity. Write one sentence per failure naming input, wrong behaviour, and the step where it went wrong.",
          },
          {
            id: "c24",
            label: "C · CODIFY",
            text: "Turn each failure mode into an eval case. Code checks for hard constraints, an LLM judge with a rubric for the fuzzy ones.",
            detail: "Code first: schema, citations, tool path, refusal format. Judge only for faithfulness, helpfulness, tone.",
          },
          {
            id: "c25",
            label: "E · ENFORCE",
            text: "Run the eval set in CI and gate every deploy on it. A change that regresses the set does not merge.",
            detail: "Report the delta with trace ids, not just pass/fail. Add a scheduled run to catch drift.",
          },
        ],
      },
      {
        id: "g10",
        title: "Two evals people skip",
        tone: "violet",
        items: [
          {
            id: "c26",
            label: "JUDGE",
            text: "Your LLM-as-judge scores against a written rubric and is calibrated to human labels on a sample. An uncalibrated judge is a vibe with an API bill.",
            detail: "Label 50-100 answers by hand. Measure agreement. Pin the judge model and version the rubric.",
          },
          {
            id: "c27",
            label: "TRAJECTORY",
            text: "Agents are evaluated on the path, not just the final answer. The right answer reached by the wrong route is still a bug waiting to surface.",
            detail: "Assert required tools, forbidden tools, max steps, and max cost on the recorded trace.",
          },
        ],
      },
    ],
  },
  {
    id: "stage-05",
    no: "05",
    title: "Memory and shipping",
    short: "Memory & shipping",
    tone: "violet",
    gate: "Runs are traceable, resumable, and reversible, with a kill switch.",
    groups: [
      {
        id: "g11",
        title: "Pick the least memory",
        tone: "violet",
        items: [
          {
            id: "c28",
            label: "STATELESS",
            text: "Nothing between calls. Right for one-shot tasks: extraction, classification, a single answer.",
            detail: "Start here. Climb only when an eval fails without the next rung.",
          },
          {
            id: "c29",
            label: "BUFFER",
            text: "The recent turns. Right for short conversations where only the last few messages matter.",
            detail: "Keep the last N turns inside the same context budget as every other channel.",
          },
          {
            id: "c30",
            label: "SUMMARY",
            text: "A compressed history. Right for long sessions where the gist matters more than the transcript.",
            detail: "Keep the raw transcript in storage; the summary is derived, untrusted, and versioned.",
          },
          {
            id: "c31",
            label: "RETRIEVAL",
            text: "Past facts on demand. Right for a large history you query like a corpus (RAG over memory).",
            detail: "Same hybrid + rerank discipline as document retrieval, with access scope per memory.",
          },
          {
            id: "c32",
            label: "PERSISTENT",
            text: "Structured facts, entities. Right for agents that must recall users and state across sessions.",
            detail: "Highest cost, latency, complexity, and risk. Needs retention, redaction, and delete-on-request.",
          },
        ],
      },
      {
        id: "g12",
        title: "Before it goes live",
        tone: "amber",
        items: [
          {
            id: "c33",
            label: "DURABLE",
            text: "Long runs use a durable runtime: state is checkpointed, runs are resumable, retries are idempotent. A restart does not lose the job.",
            detail: "Checkpoint after every step, not at the end. Test by killing the process mid-run.",
          },
          {
            id: "c34",
            label: "OBSERVE",
            text: "The same tracing you built for evals runs in production, with cost and latency monitoring and alerts on spikes.",
            detail: "Alert on error rate, fallback rate, p95 latency, cost per task, and live judge score. Link alerts to traces.",
          },
          {
            id: "c35",
            label: "REVERSIBLE",
            text: "Prompts and model versions are pinned so you can roll back, rollout sits behind a flag, and there is a kill switch.",
            detail: "Rollback in under a minute as a config change. Rehearse the kill switch in staging on every release.",
          },
        ],
      },
    ],
  },
];

export const redFlags: string[] = [
  "A malformed model response can crash a request.",
  "Nobody has measured retrieval quality.",
  "An agent can take a destructive action without a human.",
  "There is no eval that would catch the regression you are about to ship.",
  "You cannot roll back the last prompt change in under a minute.",
  "A secret or API key is exposed to the browser.",
];

export const shipGates: { no: string; stage: string; gate: string; tone: string }[] = [
  { no: "01", stage: "The model behind an API", gate: "Structured outputs validated, prompts versioned and pinned, cost per task tracked.", tone: "accent" },
  { no: "02", stage: "Retrieval", gate: "Recall@k measured on a labelled set before any generation tuning. Hybrid search, reranked.", tone: "sky" },
  { no: "03", stage: "Agents", gate: "Step and cost caps, least-privilege tools, untrusted-input boundary, human sign-off on destructive actions.", tone: "flame" },
  { no: "04", stage: "Evals", gate: "TRACE closed: a regression set runs in CI and gates every deploy. Judge calibrated, trajectory checked.", tone: "emerald" },
  { no: "05", stage: "Memory and shipping", gate: "Least memory that works, durable runtime, traceable and resumable runs, kill switch and rollback.", tone: "violet" },
];
