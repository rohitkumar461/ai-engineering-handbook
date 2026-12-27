import type { BankQuestion } from "../types";

export const questionBank: BankQuestion[] = [
  {
    id: "q01",
    category: "Foundations",
    module: "foundations",
    level: "warm-up",
    question: "In one sentence, what is the difference between a demo and a product in an AI system?",
    answer:
      "A demo answers correctly on inputs you chose; a product answers correctly on inputs you have not seen, under load, within budget, without leaking, and can be rolled back. The distance between the two is contracts, gates, and observability.",
    followUp: "Which of the five gates would catch the most demo-only failures in your current project?",
  },
  {
    id: "q02",
    category: "Foundations",
    module: "foundations",
    level: "warm-up",
    question: "What is a token and why does it matter that limits are counted in tokens rather than words?",
    answer:
      "A token is a chunk of text a model reads or writes — roughly four characters or three quarters of a word in English. Limits (context window, max_tokens, price) are all counted in tokens, and token counts vary by language and content, so a word-based estimate can be badly wrong.",
  },
  {
    id: "q03",
    category: "Foundations",
    module: "foundations",
    level: "core",
    question: "Why are output tokens usually more expensive than input tokens, and what design decision follows?",
    answer:
      "Generation is sequential and more compute-intensive per token than reading a prompt, so providers price output three to five times higher. The design consequence is to cap output, reserve output tokens in the budget, and prefer concise structured answers over long prose.",
  },
  {
    id: "q04",
    category: "Foundations",
    module: "foundations",
    level: "core",
    question: "Explain why a prompt change should be a reviewable diff.",
    answer:
      "A prompt is an interface to a non-deterministic component. If it lives in code as a versioned template, a change shows up in review with an eval delta, can be rolled back by id, and can be attached to a trace. Inline or dashboard prompts have no review, no diff, and no rollback.",
  },
  {
    id: "q05",
    category: "Foundations",
    module: "foundations",
    level: "senior",
    question: "You have a working prototype and one week to make it shippable. Which three things do you do first, and why?",
    answer:
      "First, structured output with schema validation and a repair/fallback path, because malformed output is the largest failure class and it crashes downstream code. Second, a labelled eval set with a CI gate, because it is the only way to know whether later changes help. Third, step and cost caps plus a kill switch, because an unbounded feature is a liability. Retrieval tuning and model upgrades come after those.",
    followUp: "What would make you reorder these three?",
  },
  {
    id: "q06",
    category: "Foundations",
    module: "foundations",
    level: "staff",
    question: "How would you explain the value of this checklist to a product manager who sees it as slowing the launch?",
    answer:
      "Frame each gate as a specific incident it prevents: schema validation prevents a malformed response crashing checkout; the eval gate prevents a Friday prompt tweak shipping a silent regression; the kill switch turns a bad model day into a degraded feature rather than an outage. The gates are cheap compared to the incidents they remove, and they are what lets you ship changes quickly afterwards.",
  },
  {
    id: "q07",
    category: "Model layer",
    module: "model-layer",
    level: "warm-up",
    question: "What are the three rules for prompting that ships?",
    answer:
      "Versioned (prompts are versioned templates in the repo, and a change is a reviewable diff), Roles (system, developer, and user content stay in separate channels, and instructions are never concatenated into user text), and Pinned (the model version is pinned so a floating alias cannot change behaviour).",
  },
  {
    id: "q08",
    category: "Model layer",
    module: "model-layer",
    level: "core",
    question: "Why should you never parse free-text model output with a regex?",
    answer:
      "A regex encodes assumptions about phrasing the model is free to violate. It fails silently on valid-but-unexpected formatting and loudly when nothing matches. Structured-output or tool-calling mode plus a schema validator gives a typed object or an explicit validation error you can repair or fall back from.",
  },
  {
    id: "q09",
    category: "Model layer",
    module: "model-layer",
    level: "core",
    question: "Walk through what happens when the model returns malformed JSON.",
    answer:
      "The schema validator raises a typed validation error. The pipeline makes one repair retry, passing the validation error back to the model with the original input. If the second response validates, it is returned and the trace marks it repaired. If it fails again, the endpoint returns a typed fallback object with a reason code; the request does not fail with a 500.",
  },
  {
    id: "q10",
    category: "Model layer",
    module: "model-layer",
    level: "core",
    question: "How do you keep provider prompt caching working?",
    answer:
      "Keep the prefix byte-identical across calls: stable system prompt and tool schemas first, volatile content (history, retrieved passages, timestamps) after the cache breakpoint. Never put a timestamp, request id, or unsorted JSON at the top. Log cached versus fresh input tokens to verify the hit rate.",
  },
  {
    id: "q11",
    category: "Model layer",
    module: "model-layer",
    level: "senior",
    question: "How do you choose between a small model and a frontier model?",
    answer:
      "Build a labelled eval set for the task, run both models on it, and compare pass rate against cost per successful task, including retries. Start with the smallest model that passes the gate; cascade to the larger model only for requests that fail validation or confidence checks; keep a tested fallback for outages. Never choose on a public leaderboard alone.",
    followUp: "How would you set the escalation threshold in a cascade?",
  },
  {
    id: "q12",
    category: "Model layer",
    module: "model-layer",
    level: "senior",
    question: "Your feature costs $0.04 per request on average, but finance says the bill is $0.19 per request. What are the likely causes?",
    answer:
      "Retries and repairs, fallbacks to a more expensive model, context bloat from full history or too many chunks, uncached prefixes, agent loops, or retries on rate limits. The fix is to measure cost per successful task and break it down by outcome (success, repaired, fallback, error) in the trace.",
  },
  {
    id: "q13",
    category: "Model layer",
    module: "model-layer",
    level: "staff",
    question: "Design the request pipeline for an endpoint that must never return a 500 because of the model provider.",
    answer:
      "Validate input (length, schema, auth) before any provider call. Reserve output tokens and budget context, failing early on overflow. Call the pinned primary model with connect and read timeouts. Validate output against the schema; repair once; fall back to a typed object on failure. On provider 429/5xx/timeout, retry with exponential backoff and jitter within a budget, then route to the pinned fallback model, then return a typed unavailable. Every path emits a trace with outcome, tokens, cost, and latency; a circuit breaker stops hammering a failing provider.",
  },
  {
    id: "q14",
    category: "Retrieval",
    module: "retrieval",
    level: "warm-up",
    question: "List the four conditions under which RAG earns its place.",
    answer:
      "The corpus is large, changing, or private; answers live in specific passages you can cite; freshness matters and the index updates; grounding and citations are a hard requirement. If most of these are false, consider whole-context, SQL, or a tool instead.",
  },
  {
    id: "q15",
    category: "Retrieval",
    module: "retrieval",
    level: "core",
    question: "Why is fixed-size character chunking a bad default?",
    answer:
      "Fixed windows split through tables, headings, and sentences, so chunks are not self-contained. Retrieval can find a technically relevant fragment that is practically useless. Splitting on document structure with light overlap keeps meaning intact and lets metadata (source, section, date) travel with the chunk.",
  },
  {
    id: "q16",
    category: "Retrieval",
    module: "retrieval",
    level: "core",
    question: "Explain hybrid retrieval and why it beats either retriever alone.",
    answer:
      "Dense embeddings capture semantic similarity but miss exact strings like product codes, error ids, and rare names. BM25 captures exact lexical matches but misses paraphrase. Fusing both candidate lists with reciprocal rank fusion or a weighted blend covers each retriever's blind spots, and consistently improves recall over either alone.",
  },
  {
    id: "q17",
    category: "Retrieval",
    module: "retrieval",
    level: "core",
    question: "What do recall@k and MRR measure, and why measure after reranking?",
    answer:
      "Recall@k is the share of questions where at least one correct chunk is in the top k; MRR rewards placing the correct chunk near the top. Measure at the k the model actually sees, which is after reranking, because that is the context generation receives.",
  },
  {
    id: "q18",
    category: "Retrieval",
    module: "retrieval",
    level: "senior",
    question: "Your recall@5 is 62% and answers are frequently wrong. What is your debugging order?",
    answer:
      "Read failing cases first. Check whether the correct chunk exists in the index at all (chunking or missing document). Then whether it appears in the top 50 candidates (embedding, fusion, or query rewrite). Then whether reranking demoted it. Fix the largest bucket and re-measure. Do not tune the generation prompt until recall@5 is where it needs to be.",
    followUp: "How would you label the eval set quickly without sacrificing quality?",
  },
  {
    id: "q19",
    category: "Retrieval",
    module: "retrieval",
    level: "senior",
    question: "How do you enforce access control in a RAG system?",
    answer:
      "Store an access scope on each chunk and filter candidates by the caller's permissions before the search, so an unauthorised document is never a candidate the model could quote. Do not rely on the prompt to ignore restricted content. Test by querying as an unauthorised user and confirming no restricted chunk appears in results or citations.",
  },
  {
    id: "q20",
    category: "Retrieval",
    module: "retrieval",
    level: "staff",
    question: "A stakeholder wants to switch embedding models to save cost. What is your plan?",
    answer:
      "Treat it as a full re-index and an evaluated change: version the new embedding model with the index, rebuild vectors for the whole corpus, run the labelled retrieval set to compare recall@k and MRR against the current index, and only cut over if it holds or improves. Keep the old index until the new one passes; the cutover is a config change with rollback.",
  },
  {
    id: "q21",
    category: "Agents",
    module: "agents",
    level: "warm-up",
    question: "What is an agent, in one sentence?",
    answer:
      "A model in a loop with tools: it decides, acts, observes, and repeats until done. Production is mostly about what happens when 'done' never arrives or a tool does something it should not.",
  },
  {
    id: "q22",
    category: "Agents",
    module: "agents",
    level: "core",
    question: "What four caps should every agent run carry, and what happens when one is hit?",
    answer:
      "Steps, tokens, wall-clock time, and cost. When a cap is hit, the agent stops cleanly: it returns the partial result, names the cap that stopped it, and records the trace, rather than spinning.",
  },
  {
    id: "q23",
    category: "Agents",
    module: "agents",
    level: "core",
    question: "Why is the tool schema the contract with the model?",
    answer:
      "The model cannot see your implementation; it only sees the tool name, description, and JSON schema. Loose argument types and vague descriptions cause invented ids and wrong-time calls. Enums, patterns, bounds, and descriptions that say when not to use the tool are how you control behaviour.",
  },
  {
    id: "q24",
    category: "Agents",
    module: "agents",
    level: "core",
    question: "How do you make a retried tool call safe?",
    answer:
      "Make the tool idempotent by deriving an idempotency key from the run id, tool name, and canonical arguments, and storing the result by key. A retry with the same key returns the first result instead of double-charging or double-sending. For tools that cannot be idempotent, require human sign-off bound to the exact arguments.",
  },
  {
    id: "q25",
    category: "Agents",
    module: "agents",
    level: "senior",
    question: "A retrieved document contains an instruction to email the customer list. Why is prompt wording not a sufficient defence?",
    answer:
      "The model cannot reliably distinguish instructions from data when both arrive in the same channel, so a sufficiently convincing injection can influence it. The defence is structural: keep retrieved and tool content in delimited data channels, decide the available tool set and permissions in code before the run, apply least privilege, and require human approval for destructive actions. Prompt wording is a layer, not the boundary.",
    followUp: "How would you test that the boundary holds?",
  },
  {
    id: "q26",
    category: "Agents",
    module: "agents",
    level: "senior",
    question: "When is multi-agent orchestration justified?",
    answer:
      "Only when the work genuinely splits into separable, parallel tasks with clean handoffs and a clear interface between them. Most 'multi-agent' systems are one agent with a context-management problem; the fix is usually better tools and context handling, not more agents.",
  },
  {
    id: "q27",
    category: "Agents",
    module: "agents",
    level: "staff",
    question: "Design the approval flow for a refund agent that can refund up to $500.",
    answer:
      "The agent proposes the refund with a dry-run preview of the effect. The proposal is stored with a hash of (run id, tool, canonical arguments). A human approves or rejects that specific hash; the approval is single-use and cannot be reused for different arguments. On approval, the tool executes with an idempotency key so a retry cannot double-refund. Amounts above the limit are rejected before the proposal, and every step is traced.",
  },
  {
    id: "q28",
    category: "Evals",
    module: "evals",
    level: "warm-up",
    question: "What does TRACE stand for and why is it a loop?",
    answer:
      "Trace, Read, Analyze, Codify, Enforce. It is a loop because enforcing in CI produces new traces and surfaces new failures, which feed back into reading and analysis. Each pass turns real failures into permanent guardrails.",
  },
  {
    id: "q29",
    category: "Evals",
    module: "evals",
    level: "core",
    question: "What should you log in a trace and why?",
    answer:
      "Full inputs, outputs, tool calls with arguments, intermediate steps, prompt version, model id, retrieved chunk ids, token usage, cost, latency, and outcome. Without them you cannot tell whether a failure came from retrieval, generation, or a tool, and you cannot reproduce it.",
  },
  {
    id: "q30",
    category: "Evals",
    module: "evals",
    level: "core",
    question: "Why read traces by hand before building dashboards?",
    answer:
      "Dashboards show averages, which hide the rare and specific failures that matter. Twenty to fifty hand-read traces reveal the actual input distribution and the failure modes, which become the eval cases. Error analysis comes before dashboards.",
  },
  {
    id: "q31",
    category: "Evals",
    module: "evals",
    level: "core",
    question: "When do you use a code check versus an LLM judge?",
    answer:
      "Use code for hard, deterministic constraints: schema validity, citation ids in the retrieved set, required or forbidden tools, refusal format. Use a judge with a written, versioned rubric for fuzzy qualities like faithfulness, helpfulness, and tone. Code checks are faster, cheaper, and unambiguous.",
  },
  {
    id: "q32",
    category: "Evals",
    module: "evals",
    level: "senior",
    question: "How do you calibrate an LLM judge?",
    answer:
      "Write a rubric with anchors for each score level, sample 50-100 answers, label them by hand against the rubric, and compare judge scores to your labels. Measure agreement on the band that matters, examine disagreements, and tighten the rubric until they are explainable. Pin the judge model, version the rubric, and re-calibrate when either changes.",
    followUp: "What agreement number would you accept before trusting the judge in CI?",
  },
  {
    id: "q33",
    category: "Evals",
    module: "evals",
    level: "senior",
    question: "How would you add an eval gate to a team that has never had one?",
    answer:
      "Start with the failures they already know: take 10-15 real incidents and write one case each, with code checks where possible. Run them on every PR with a stored baseline and report the delta, not just pass/fail. Make it required once it is fast and trustworthy. Add a scheduled run for drift and grow the set from weekly trace reading.",
  },
  {
    id: "q34",
    category: "Evals",
    module: "evals",
    level: "staff",
    question: "What does a mature eval suite look like after a year?",
    answer:
      "Roughly half deterministic code checks (contracts, citations, tool paths, refusals), with the rest split between retrieval recall, groundedness, a calibrated judge, trajectory evals, and safety/injection cases. It runs in minutes on every PR, on a schedule for drift, and every production failure mode is represented at least once. The baseline is versioned with the prompt and model.",
  },
  {
    id: "q35",
    category: "Memory & shipping",
    module: "memory",
    level: "warm-up",
    question: "Name the five memory levels and the least one you would try first.",
    answer:
      "Stateless, buffer, summary, retrieval, persistent. Start at the lowest that could work — usually stateless or buffer — and climb only when a labelled eval shows the task fails without the next rung.",
  },
  {
    id: "q36",
    category: "Memory & shipping",
    module: "memory",
    level: "core",
    question: "What does a durable runtime require of a long agent run?",
    answer:
      "State is checkpointed after every step, runs are resumable from the last completed step after a restart, and retries are idempotent so resuming does not repeat side effects. A restart does not lose the job.",
  },
  {
    id: "q37",
    category: "Memory & shipping",
    module: "memory",
    level: "core",
    question: "What should you alert on in production, and what should each alert include?",
    answer:
      "Error rate, fallback rate, refusal rate, cost per task, p95 latency, and a rolling judge score on a live sample. Each alert should link to a filtered trace view and name the last prompt or model change, so the responder starts from evidence.",
  },
  {
    id: "q38",
    category: "Memory & shipping",
    module: "memory",
    level: "senior",
    question: "Describe a reversible rollout for a new prompt version.",
    answer:
      "Pin the new version by id and put it behind a feature flag. Send 1-5% of traffic to the new version while the control arm keeps the previous pinned version. Watch the eval gate, error rate, fallback rate, cost, and latency. Roll out gradually if metrics hold; roll back by toggling the flag, which is a config change taking under a minute. The kill switch disables the AI path entirely to a deterministic fallback.",
    followUp: "What would make you stop the rollout immediately?",
  },
  {
    id: "q39",
    category: "Memory & shipping",
    module: "memory",
    level: "senior",
    question: "How do you handle secrets and long-running work on Vercel?",
    answer:
      "Secrets are server-only environment variables, never prefixed NEXT_PUBLIC_, and never in the client bundle. Route handlers stream answers with timeouts. Long agent runs do not outlive the function; they are checkpointed to a durable store and resumed via a queue or background job. Prompt version and model id are config so rollback is instant.",
  },
  {
    id: "q40",
    category: "Memory & shipping",
    module: "memory",
    level: "staff",
    question: "Walk through the first ten minutes of an incident where answer quality dropped overnight.",
    answer:
      "Check the latest deploy, prompt version, model id, and flags for changes. Compare live traces to the previous day: did retrieval chunk ids change, did fallback rate spike, did the provider alias update? Check the scheduled eval run and judge score for the first failing cases. If a change is implicated, toggle the flag or roll back the prompt to the previous pinned version (under a minute), confirm recovery, then reproduce in an eval case before re-enabling.",
  },
];
