export type FlowNodeKind =
  | "input"
  | "process"
  | "model"
  | "gate"
  | "store"
  | "human"
  | "danger"
  | "output";

export interface FlowNode {
  id: string;
  label: string;
  sub?: string;
  kind?: FlowNodeKind;
  col?: number;
  row?: number;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
  back?: boolean;
}

export interface FlowSpec {
  title: string;
  caption?: string;
  direction?: "horizontal" | "vertical";
  nodes: FlowNode[];
  edges: FlowEdge[];
}

const fiveStages: FlowSpec = {
  title: "The five gates of a production AI system",
  direction: "vertical",
  caption:
    "Each stage ends at a single gate. If you cannot answer the gate question with a number or an artifact, the stage is not done.",
  nodes: [
    { id: "idea", label: "Prototype", sub: "prompt in a playground", kind: "input" },
    { id: "m1", label: "01 Model behind an API", sub: "schema-validated, versioned", kind: "process" },
    { id: "m2", label: "02 Retrieval", sub: "measured before tuning", kind: "process" },
    { id: "m3", label: "03 Agents", sub: "loops with leashes", kind: "process" },
    { id: "m4", label: "04 Evals", sub: "TRACE loop in CI", kind: "gate" },
    { id: "m5", label: "05 Memory & shipping", sub: "durable, traceable, reversible", kind: "output" },
  ],
  edges: [
    { from: "idea", to: "m1" },
    { from: "m1", to: "m2" },
    { from: "m2", to: "m3" },
    { from: "m3", to: "m4" },
    { from: "m4", to: "m5" },
  ],
};

const requestLifecycle: FlowSpec = {
  title: "Anatomy of one production request",
  direction: "vertical",
  caption:
    "Nothing reaches the provider without passing a guard, a budget, and a schema. Nothing returns to the user without validation and a typed fallback.",
  nodes: [
    { id: "client", label: "Client", sub: "streamed UI request", kind: "input" },
    { id: "gateway", label: "Gateway route", sub: "auth, rate limit, request id", kind: "process" },
    { id: "budget", label: "Context budget", sub: "trim history, cap tokens", kind: "process" },
    { id: "guard", label: "Input screen", sub: "length, PII, injection", kind: "gate" },
    { id: "retrieve", label: "Retrieve + rerank", sub: "optional, grounded", kind: "store" },
    { id: "model", label: "Model call", sub: "pinned version, structured output", kind: "model" },
    { id: "validate", label: "Validate", sub: "schema parse + repair retry", kind: "gate" },
    { id: "output", label: "Output check", sub: "PII, policy, citations", kind: "gate" },
    { id: "fallback", label: "Typed fallback", sub: "never crash the request", kind: "danger" },
    { id: "response", label: "Stream / JSON", sub: "traced, costed, logged", kind: "output" },
  ],
  edges: [
    { from: "client", to: "gateway" },
    { from: "gateway", to: "budget" },
    { from: "budget", to: "guard" },
    { from: "guard", to: "retrieve" },
    { from: "retrieve", to: "model" },
    { from: "model", to: "validate" },
    { from: "validate", to: "output" },
    { from: "output", to: "response" },
    { from: "validate", to: "fallback", label: "parse fails twice" },
    { from: "guard", to: "fallback", label: "blocked" },
  ],
};

const ragPipeline: FlowSpec = {
  title: "The retrieval pipeline, end to end",
  direction: "vertical",
  caption:
    "Retrieval quality is decided at ingest and ranking, not at the generation prompt. Measure recall@k after reranking, before you touch a single prompt token.",
  nodes: [
    { id: "docs", label: "Sources", sub: "docs, tickets, PDFs, DB rows", kind: "input" },
    { id: "parse", label: "Parse & clean", sub: "structure preserved, boilerplate stripped", kind: "process" },
    { id: "chunk", label: "Semantic chunk", sub: "headings, light overlap, metadata", kind: "process" },
    { id: "embed", label: "Embed", sub: "dense vectors, pinned model", kind: "process" },
    { id: "index", label: "Hybrid index", sub: "vector + BM25 in one store", kind: "store" },
    { id: "query", label: "Query rewrite", sub: "expand acronyms, split multi-hop", kind: "process" },
    { id: "candidates", label: "Candidates", sub: "top 50-100 fused (RRF)", kind: "store" },
    { id: "rerank", label: "Cross-encoder rerank", sub: "narrow to 5-8 passages", kind: "model" },
    { id: "generate", label: "Grounded generation", sub: "cite or refuse", kind: "model" },
    { id: "answer", label: "Cited answer", sub: "chunk ids + span refs", kind: "output" },
  ],
  edges: [
    { from: "docs", to: "parse" },
    { from: "parse", to: "chunk" },
    { from: "chunk", to: "embed" },
    { from: "embed", to: "index" },
    { from: "query", to: "index", label: "query" },
    { from: "index", to: "candidates" },
    { from: "candidates", to: "rerank" },
    { from: "rerank", to: "generate" },
    { from: "generate", to: "answer" },
  ],
};

const agentLoop: FlowSpec = {
  title: "The agent loop with a leash",
  caption:
    "The loop is the easy part. The leash is the product: a hard ceiling on steps, tokens, time and cost, plus a stop condition that is not the model's opinion.",
  nodes: [
    { id: "task", label: "Task", sub: "user goal + budget", kind: "input" },
    { id: "plan", label: "Decide", sub: "model picks next action", kind: "model" },
    { id: "cap", label: "Caps check", sub: "steps, tokens, time, cost", kind: "gate" },
    { id: "call", label: "Call tool", sub: "schema-validated input", kind: "process" },
    { id: "perm", label: "Permission", sub: "least privilege, sandbox", kind: "human" },
    { id: "obs", label: "Observation", sub: "structured, truncated, untrusted", kind: "store" },
    { id: "done", label: "Final answer", sub: "typed + verified", kind: "output" },
    { id: "stop", label: "Stop cleanly", sub: "partial result + reason", kind: "danger" },
  ],
  edges: [
    { from: "task", to: "plan" },
    { from: "plan", to: "cap" },
    { from: "cap", to: "call", label: "under budget" },
    { from: "cap", to: "stop", label: "cap hit" },
    { from: "call", to: "perm" },
    { from: "perm", to: "obs", label: "allowed" },
    { from: "obs", to: "plan", label: "loop", back: true },
    { from: "plan", to: "done", label: "finish" },
  ],
};

const traceLoop: FlowSpec = {
  title: "TRACE: the loop that turns failures into guardrails",
  direction: "vertical",
  caption:
    "A regression that is not written down as an eval is a bug you have scheduled to ship again.",
  nodes: [
    { id: "t", label: "T · Trace", sub: "log inputs, outputs, tool calls, steps", kind: "input" },
    { id: "r", label: "R · Read", sub: "read traces by hand, name real failures", kind: "human" },
    { id: "a", label: "A · Analyze", sub: "cluster into modes, count them", kind: "process" },
    { id: "c", label: "C · Codify", sub: "one eval per failure mode", kind: "process" },
    { id: "e", label: "E · Enforce", sub: "run in CI, gate the deploy", kind: "gate" },
  ],
  edges: [
    { from: "t", to: "r" },
    { from: "r", to: "a" },
    { from: "a", to: "c" },
    { from: "c", to: "e" },
    { from: "e", to: "t", label: "new failures", back: true },
  ],
};

const guardrailFlow: FlowSpec = {
  title: "Guardrails around the model, not inside the prompt",
  direction: "vertical",
  caption:
    "Every boundary is code with a typed return value. A refusal is a product decision, not an exception.",
  nodes: [
    { id: "in", label: "User input", sub: "untrusted", kind: "input" },
    { id: "len", label: "Length + rate cap", sub: "reject early, cheaply", kind: "gate" },
    { id: "inj", label: "Injection screen", sub: "data vs instruction channel", kind: "gate" },
    { id: "llm", label: "Model call", sub: "separate channels, pinned", kind: "model" },
    { id: "schema", label: "Schema parse", sub: "Pydantic / zod", kind: "gate" },
    { id: "repair", label: "Repair retry", sub: "one attempt with error text", kind: "process" },
    { id: "pii", label: "Output policy", sub: "PII, unsafe content, citations", kind: "gate" },
    { id: "ok", label: "Response", sub: "typed success", kind: "output" },
    { id: "err", label: "Typed failure", sub: "refusal / fallback / retry-later", kind: "danger" },
  ],
  edges: [
    { from: "in", to: "len" },
    { from: "len", to: "inj" },
    { from: "inj", to: "llm" },
    { from: "llm", to: "schema" },
    { from: "schema", to: "pii", label: "valid" },
    { from: "schema", to: "repair", label: "invalid" },
    { from: "repair", to: "schema", label: "once", back: true },
    { from: "repair", to: "err", label: "still invalid" },
    { from: "pii", to: "ok" },
    { from: "pii", to: "err", label: "policy" },
    { from: "len", to: "err", label: "over limit" },
    { from: "inj", to: "err", label: "blocked" },
  ],
};

const memorySpectrum: FlowSpec = {
  title: "Pick the least memory the task needs",
  direction: "vertical",
  caption:
    "Memory is a cost and a liability before it is a feature. Climb this ladder only when the task fails without the next rung.",
  nodes: [
    { id: "s", label: "Stateless", sub: "nothing between calls", kind: "input" },
    { id: "b", label: "Buffer", sub: "recent turns", kind: "process" },
    { id: "sm", label: "Summary", sub: "compressed history", kind: "process" },
    { id: "rt", label: "Retrieval", sub: "facts on demand", kind: "store" },
    { id: "p", label: "Persistent", sub: "structured entities + state", kind: "store" },
    { id: "ship", label: "Durable runtime", sub: "checkpoint, resume, kill switch", kind: "output" },
  ],
  edges: [
    { from: "s", to: "b" },
    { from: "b", to: "sm" },
    { from: "sm", to: "rt" },
    { from: "rt", to: "p" },
    { from: "p", to: "ship" },
  ],
};

const deployPipeline: FlowSpec = {
  title: "From commit to production on Vercel",
  direction: "vertical",
  caption:
    "Vercel gives you previews for free. The eval gate is what turns a preview into a safe deploy.",
  nodes: [
    { id: "pr", label: "Pull request", sub: "prompt + code diff together", kind: "input" },
    { id: "ci", label: "CI: evals", sub: "regression set, judge calibrated", kind: "gate" },
    { id: "build", label: "Vercel build", sub: "preview deployment", kind: "process" },
    { id: "review", label: "Preview review", sub: "human reads traces + diff", kind: "human" },
    { id: "prod", label: "Production", sub: "pinned prompt + model", kind: "output" },
    { id: "obs", label: "Live tracing", sub: "cost, latency, quality alerts", kind: "store" },
    { id: "kill", label: "Kill switch", sub: "flag off, rollback < 1 min", kind: "danger" },
  ],
  edges: [
    { from: "pr", to: "ci" },
    { from: "ci", to: "build", label: "passes" },
    { from: "build", to: "review" },
    { from: "review", to: "prod" },
    { from: "prod", to: "obs" },
    { from: "obs", to: "kill", label: "spike" },
    { from: "kill", to: "pr", label: "fix", back: true },
  ],
};

const evalAnatomy: FlowSpec = {
  title: "How a single eval case runs",
  direction: "vertical",
  caption:
    "A case is input + expected behaviour + checker. The checker is code for hard constraints and a calibrated judge for the fuzzy parts.",
  nodes: [
    { id: "case", label: "Case", sub: "input, context, expected", kind: "input" },
    { id: "run", label: "Run system", sub: "pinned prompt + model", kind: "model" },
    { id: "hard", label: "Hard checks", sub: "schema, citations, tool path", kind: "gate" },
    { id: "judge", label: "LLM judge", sub: "written rubric, calibrated", kind: "human" },
    { id: "score", label: "Score", sub: "pass/fail + reason + trace id", kind: "store" },
    { id: "gate", label: "Release gate", sub: "no merge on regression", kind: "output" },
  ],
  edges: [
    { from: "case", to: "run" },
    { from: "run", to: "hard" },
    { from: "hard", to: "judge", label: "passes constraints" },
    { from: "hard", to: "score", label: "hard fail" },
    { from: "judge", to: "score" },
    { from: "score", to: "gate" },
  ],
};

const costFlow: FlowSpec = {
  title: "Where the money actually goes",
  direction: "vertical",
  caption:
    "Cost per successful task, not cost per token. A cheap model that fails 30% of the time and retries is the expensive option.",
  nodes: [
    { id: "tok", label: "Input tokens", sub: "system + tools + history + retrieval", kind: "input" },
    { id: "cached", label: "Prompt cache", sub: "stable prefix billed at discount", kind: "process" },
    { id: "out", label: "Output tokens", sub: "often 3-5x input price", kind: "model" },
    { id: "retry", label: "Retries", sub: "repair + provider failover", kind: "danger" },
    { id: "loop", label: "Agent steps", sub: "steps x tokens x model", kind: "danger" },
    { id: "task", label: "Cost / successful task", sub: "the only number that matters", kind: "output" },
  ],
  edges: [
    { from: "tok", to: "cached" },
    { from: "cached", to: "out" },
    { from: "out", to: "retry" },
    { from: "retry", to: "loop" },
    { from: "loop", to: "task" },
  ],
};

const evalFlywheel: FlowSpec = {
  title: "The project build order",
  direction: "vertical",
  caption:
    "Build the thinnest vertical slice first, then harden one layer at a time in the order failures actually arrive.",
  nodes: [
    { id: "p0", label: "Week 1 · Foundations", sub: "tokens, budgets, one API route", kind: "input" },
    { id: "p1", label: "Week 2 · Model layer", sub: "schema, repair, fallback, cache", kind: "process" },
    { id: "p2", label: "Week 3 · Retrieval", sub: "hybrid + rerank + recall@k", kind: "process" },
    { id: "p3", label: "Week 4 · Agents", sub: "loop, tools, caps, approvals", kind: "process" },
    { id: "p4", label: "Week 5 · Evals", sub: "traces, judge, CI gate", kind: "gate" },
    { id: "p5", label: "Week 6 · Memory + ship", sub: "durable runs, deploy, kill switch", kind: "output" },
  ],
  edges: [
    { from: "p0", to: "p1" },
    { from: "p1", to: "p2" },
    { from: "p2", to: "p3" },
    { from: "p3", to: "p4" },
    { from: "p4", to: "p5" },
  ],
};

export const flows: Record<string, FlowSpec> = {
  "five-stages": fiveStages,
  "request-lifecycle": requestLifecycle,
  "rag-pipeline": ragPipeline,
  "agent-loop": agentLoop,
  "trace-loop": traceLoop,
  "guardrail-flow": guardrailFlow,
  "memory-spectrum": memorySpectrum,
  "deploy-pipeline": deployPipeline,
  "eval-anatomy": evalAnatomy,
  "cost-flow": costFlow,
  "build-order": evalFlywheel,
};
