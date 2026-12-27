import type { Module } from "../types";

export const modelLayer: Module = {
  slug: "model-layer",
  no: "01",
  stage: "Stage 01",
  title: "Put the model behind",
  em: "a real API",
  tagline:
    "Turn a prompt that works in a playground into an endpoint a teammate can call a thousand times without surprises.",
  intro: [
    "The first job is not a clever prompt. It is a contract: a versioned template, separated channels, a pinned model, structured output, a repair path, and a budget. Everything later in the system assumes this layer is trustworthy.",
    "This module walks through the three groups on the checklist — prompting that ships, structured output and guardrails, and cost and model choice — then makes you build them.",
  ],
  tone: "accent",
  minutes: 52,
  gate: "Outputs are schema-validated with a repair retry and a typed fallback, prompts are versioned and pinned, and you can state cost per successful task.",
  source: "The AI Engineer's Production Checklist · Stage 01",
  quizIds: ["m1q1", "m1q2", "m1q3", "m1q4", "m1q5", "m1q6"],
  lessons: [
    {
      id: "versioned",
      kicker: "Lesson 01.1",
      title: "Prompts are",
      em: "code",
      summary:
        "Versioned, roles, pinned. Three rules that turn a prompt from a string into an operable interface.",
      body: [
        "A prompt that lives in a dashboard or an inline f-string is invisible to review, cannot be diffed, and cannot be rolled back. Move prompts into the repository as versioned templates with a stable id like support_answer@v3. A prompt change becomes a reviewable diff, and the eval run attached to the pull request shows whether it helped.",
        "Separate the channels. System and developer instructions stay in their own messages; user content, retrieved context, and tool output go into data channels. Never concatenate instructions into user-supplied text, and never interpolate a retrieved document into the system prompt. The model can only respect a boundary your message structure makes real.",
        "Pin the model version. A floating alias like gpt-4.1-mini can point to a different snapshot next week. When it does, your behaviour changes with no commit and no review. Pin the dated snapshot in config and treat a model upgrade as a change that must pass the eval gate.",
      ],
      chart: "drift-chart",
      points: [
        {
          label: "VERSIONED",
          text: "Prompts live in the repo as versioned templates, not inline strings scattered across the codebase. A prompt change is a reviewable diff.",
        },
        {
          label: "ROLES",
          text: "System, developer, and user content stay in separate channels. Instructions are never concatenated into user-supplied text.",
        },
        {
          label: "PINNED",
          text: "The model version is pinned. No floating alias quietly changes your behaviour overnight.",
        },
      ],
      callout: {
        label: "Rollback is a config change",
        text: "If rolling back a prompt needs a code deploy and a rebuild, it is not reversible. Keep the previous version loadable by id so the kill switch can point back in seconds.",
        tone: "flame",
      },
      check: [
        "My prompts are files in the repository with version ids.",
        "My model id is a dated snapshot stored in config, not a floating alias.",
      ],
      takeaways: [
        "Prompts are versioned artefacts with identity and a diff.",
        "Channel separation is a structural guarantee, not a prompt instruction.",
      ],
    },
    {
      id: "structured",
      kicker: "Lesson 01.2",
      title: "Structured output is the",
      em: "contract",
      summary:
        "Use the provider's structured-output or tool-calling mode and validate against a schema. Never parse free text with a regex.",
      body: [
        "When a downstream service consumes model output, the output is an interface. Treat it like one. Use the provider's structured-output or tool-calling mode with a JSON schema, and validate the result with Pydantic or zod before anything else touches it. A regex over free text is a parser that fails silently in production and loudly in demos.",
        "Schemas should be small and strict. Prefer enums over free strings, required fields over optional ones, and flat objects over deeply nested ones. A smaller schema is easier for the model to satisfy and cheaper to generate. If a field can be derived, do not ask the model for it.",
      ],
      code: {
        caption: "Schema-first output with validation and one repair retry",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from enum import Enum
from pydantic import BaseModel, Field, ValidationError

class Sentiment(str, Enum):
    positive = "positive"
    neutral = "neutral"
    negative = "negative"

class TicketTriage(BaseModel):
    sentiment: Sentiment
    priority: int = Field(ge=1, le=5)
    summary: str = Field(max_length=240)
    needs_human: bool

def parse_triage(raw: str) -> TicketTriage:
    try:
        return TicketTriage.model_validate_json(raw)
    except ValidationError as e:
        raise OutputContractError(str(e), raw=raw) from e

def triage_with_repair(call_model, text: str, max_repairs: int = 1) -> TicketTriage:
    raw = call_model(text)
    for attempt in range(max_repairs + 1):
        try:
            return parse_triage(raw)
        except OutputContractError as err:
            if attempt == max_repairs:
                return fallback_triage(text, reason=str(err))
            # Feed the validation error back once. This fixes most near-misses.
            raw = call_model(text, repair_hint=str(err))
    raise AssertionError("unreachable")`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `import { z } from "zod";

const TicketTriage = z.object({
  sentiment: z.enum(["positive", "neutral", "negative"]),
  priority: z.number().int().min(1).max(5),
  summary: z.string().max(240),
  needsHuman: z.boolean(),
});
type TicketTriage = z.infer<typeof TicketTriage>;

export async function triageWithRepair(callModel: (hint?: string) => Promise<string>, text: string) {
  let raw = await callModel();
  for (let attempt = 0; attempt <= 1; attempt++) {
    const parsed = TicketTriage.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
    if (attempt === 1) return fallbackTriage(text, parsed.error.message);
    raw = await callModel(parsed.error.message); // one repair retry
  }
}`,
          },
        ],
      },
      callout: {
        label: "One repair, then a typed fallback",
        text: "A parse failure triggers one repair retry with the validation error attached, then a typed fallback. A malformed response never takes down the request. Two retries is usually waste; zero is usually a crash.",
        tone: "rose",
      },
      check: [
        "Every model output consumed by code is validated against a schema.",
        "I have a defined behaviour for a response that fails validation twice.",
      ],
      takeaways: [
        "Structured output plus schema validation replaces brittle regex parsing.",
        "Repair once with the error text, then return a typed fallback.",
      ],
    },
    {
      id: "guardrails",
      kicker: "Lesson 01.3",
      title: "Guardrails at the",
      em: "boundary",
      summary:
        "Inputs are length-capped and screened; outputs are checked for PII and unsafe content before a user sees them.",
      body: [
        "Guardrails belong at the boundary of the model call, in code, with typed return values. Cap input length before you spend a token on it. Screen for obvious injection patterns and for content your product does not handle. On the way out, check for PII and unsafe content before the response is streamed to the user.",
        "The most important boundary is the instruction/data split. Retrieved text, tool output, and user content are untrusted data. They can inform the answer; they can never issue a privileged instruction. The model should see them in a data channel and your code should never let their contents change which tools are available or which permissions apply.",
      ],
      flow: "guardrail-flow",
      table: {
        head: ["Boundary", "Check", "On failure"],
        rows: [
          ["Input size", "Token or character cap", "Typed 413 / refuse with limit"],
          ["Input content", "Injection screen, banned topics", "Typed refusal, logged"],
          ["Context", "Retrieved text in data channel only", "Never promoted to instructions"],
          ["Output schema", "Pydantic / zod validation", "One repair retry, then fallback"],
          ["Output content", "PII redaction, unsafe content, citations", "Redact or typed refusal"],
          ["Tool calls", "Schema + permission check", "Reject call, return error to model"],
        ],
        caption: "A boundary checklist you can implement in a single request pipeline.",
      },
      callout: {
        label: "A guard is code, not a sentence",
        text: "'Please do not output personal data' in the system prompt is a wish. A redaction function on the way out is a guardrail. Use both, but count on the code.",
        tone: "amber",
      },
      check: [
        "Input length is capped before the model call, not after.",
        "Output passes a code check for PII before reaching the user.",
      ],
      takeaways: [
        "Guardrails are code with typed outcomes at the request boundary.",
        "Untrusted content lives in a data channel and never grants permission.",
      ],
    },
    {
      id: "budget",
      kicker: "Lesson 01.4",
      title: "Budget the window, cache the",
      em: "prefix",
      summary:
        "Set max_tokens, allocate the context on purpose, and keep the stable prompt prefix byte-identical so caching actually hits.",
      body: [
        "Every call needs a max_tokens ceiling, and every request needs a context budget. The checklist says the context window is budgeted on purpose: decide how many tokens go to system, tools, history, retrieval, and output before the call, and fail early if the input does not fit rather than letting the provider truncate something you needed.",
        "Prompt caching is one of the few free wins in LLM engineering, and it is easy to break. The provider caches a prefix that is byte-identical across calls. If you put a timestamp, a request id, or a reordered JSON dump at the top of the system prompt, you miss the cache on every call. Put the stable content first, the volatile content last, and verify the cache hit rate in your logs.",
      ],
      chart: "token-budget",
      points: [
        {
          label: "RESERVE OUTPUT FIRST",
          text: "Decide the maximum answer length before you fill the window. If input plus reserved output exceeds the limit, trim history before retrieval.",
        },
        {
          label: "STABLE PREFIX",
          text: "System prompt and tool schemas first, byte-identical every call. Volatile context, history, and retrieved passages come after the cache breakpoint.",
        },
        {
          label: "MEASURE HIT RATE",
          text: "Log cached vs uncached input tokens. A cache hit rate near zero on a chat product means something volatile is at the top of your prompt.",
        },
        {
          label: "TRIM BY POLICY",
          text: "Summarise old turns, drop the least relevant chunks, and never silently truncate the user's current question.",
        },
      ],
      code: {
        caption: "A context budget that fails early instead of truncating silently",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Budget:
    window: int = 32_000
    reserve_output: int = 4_000
    system: int = 1_200
    tools: int = 1_600
    history: int = 4_000
    retrieval: int = 4_000

    @property
    def available(self) -> int:
        return self.window - self.reserve_output

    def assert_fits(self, input_tokens: int) -> None:
        if input_tokens > self.available:
            raise ContextOverflow(input_tokens, self.available)

def assemble(budget: Budget, system: str, tools: str, history: list[str], chunks: list[str]) -> str:
    # Stable prefix first so provider prompt caching can hit.
    parts = [system, tools]
    prefix = "\\n".join(parts)
    history_text = "\\n".join(history[-6:])
    retrieval_text = "\\n".join(chunks[:5])
    prompt = prefix + "\\n<history>\\n" + history_text + "\\n</history>\\n<context>\\n" + retrieval_text + "\\n</context>"
    budget.assert_fits(count_tokens(prompt))
    return prompt`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `export const budget = {
  window: 32_000,
  reserveOutput: 4_000,
  system: 1_200,
  tools: 1_600,
  history: 4_000,
  retrieval: 4_000,
} as const;

export function assertFits(inputTokens: number) {
  const available = budget.window - budget.reserveOutput;
  if (inputTokens > available) {
    throw new ContextOverflow(inputTokens, available);
  }
}

export function assemble(system: string, tools: string, history: string[], chunks: string[]) {
  // Stable prefix first: system + tools are byte-identical across calls.
  const prefix = [system, tools].join("\\n");
  const prompt =
    prefix +
    "\\n<history>\\n" + history.slice(-6).join("\\n") + "\\n</history>" +
    "\\n<context>\\n" + chunks.slice(0, 5).join("\\n") + "\\n</context>";
  assertFits(countTokens(prompt));
  return prompt;
}`,
          },
        ],
      },
      check: [
        "Every call sets max_tokens and reserves output before filling input.",
        "My stable prefix is byte-identical across calls and I log cache hit rate.",
      ],
      takeaways: [
        "Budget the window explicitly; fail early rather than truncate silently.",
        "Cache hits depend on a stable prefix and are worth instrumenting.",
      ],
    },
    {
      id: "rightsize",
      kicker: "Lesson 01.5",
      title: "Right-size the model and own the",
      em: "cost",
      summary:
        "The smallest model that passes your evals serves the request, with a fallback for provider outages. You measure cost per successful task.",
      body: [
        "The checklist's RIGHT-SIZE rule has two halves. First, the smallest model that passes your evals serves the request. Second, there is a fallback model for provider outages. Both halves need to be tested: a fallback you have never invoked is a rumour, not a plan.",
        "Then change the unit of cost. Cost per token is a provider metric. Cost per successful task is your metric: total spend across attempts, repairs, retries, and fallbacks divided by tasks that actually succeeded. That number is what tells you whether a cheaper model is actually cheaper.",
      ],
      chart: "prompt-roi",
      code: {
        caption: "Cost per successful task, including retries and fallback",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from dataclasses import dataclass

PRICES = {  # USD per 1M tokens: (input, output)
    "gpt-4.1-mini-2025-04-14": (0.40, 1.60),
    "gpt-4.1-2025-04-14": (2.00, 8.00),
}

@dataclass
class Attempt:
    model: str
    input_tokens: int
    output_tokens: int
    cached_input_tokens: int = 0
    succeeded: bool = False

    def cost(self) -> float:
        pin, pout = PRICES[self.model]
        fresh = self.input_tokens - self.cached_input_tokens
        cached = self.cached_input_tokens * 0.25
        return ((fresh + cached) * pin + self.output_tokens * pout) / 1_000_000

def cost_per_success(attempts: list[Attempt]) -> float:
    successes = sum(1 for a in attempts if a.succeeded)
    if successes == 0:
        return float("inf")
    return sum(a.cost() for a in attempts) / successes`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `type Attempt = {
  model: keyof typeof PRICES;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens?: number;
  succeeded: boolean;
};

const PRICES = {
  "gpt-4.1-mini-2025-04-14": [0.4, 1.6],
  "gpt-4.1-2025-04-14": [2.0, 8.0],
} as const;

function attemptCost(a: Attempt) {
  const [pin, pout] = PRICES[a.model];
  const cached = a.cachedInputTokens ?? 0;
  const fresh = a.inputTokens - cached;
  return ((fresh + cached * 0.25) * pin + a.outputTokens * pout) / 1_000_000;
}

export function costPerSuccess(attempts: Attempt[]) {
  const ok = attempts.filter((a) => a.succeeded).length;
  if (ok === 0) return Infinity;
  return attempts.reduce((sum, a) => sum + attemptCost(a), 0) / ok;
}`,
          },
        ],
      },
      callout: {
        label: "Test the fallback on purpose",
        text: "Inject a provider 503 in staging and watch the cascade: small model fails, fallback model answers, trace records which model served the request. If you have never seen that path work, you do not have a fallback.",
        tone: "emerald",
      },
      check: [
        "I have compared two models on my own eval set, not on a leaderboard.",
        "I can state cost per successful task for my feature.",
      ],
      takeaways: [
        "Smallest passing model first, with a tested fallback for outages.",
        "Cost per successful task includes retries and fallbacks.",
      ],
    },
    {
      id: "reliability",
      kicker: "Lesson 01.6",
      title: "Retries, timeouts, and the",
      em: "typed error path",
      summary:
        "A provider failure should produce a typed outcome, not a 500. Timeouts, backoff with jitter, and a circuit breaker belong in this layer.",
      body: [
        "Providers rate-limit, time out, and occasionally return 5xx. Your endpoint should treat that as an expected condition. Every outbound call needs a connect timeout and a read timeout. Retries should be bounded, exponential with jitter, and only for retryable status codes. A circuit breaker stops you from hammering a provider that is already down.",
        "Finally, give the caller something typed. The user-facing API should return one of a small set of outcomes — success, repaired success, refusal, rate-limited, provider-unavailable, invalid-input — each with a machine-readable code. That is what lets the UI show a useful message and the eval harness assert on failures.",
      ],
      table: {
        head: ["Failure", "Retry?", "Surface to caller"],
        rows: [
          ["429 rate limited", "Yes, backoff + jitter", "retry_later after budget"],
          ["5xx provider error", "Yes, 2 attempts", "fallback model, then unavailable"],
          ["Timeout", "One retry, shorter prompt", "partial or unavailable"],
          ["Malformed output", "One repair retry", "typed fallback"],
          ["Schema invalid twice", "No", "typed fallback + alert"],
          ["Content policy", "No", "typed refusal"],
          ["Invalid user input", "No", "400 with field errors"],
        ],
        caption: "Decide the retry policy once, encode it in one place, and trace every outcome.",
      },
      callout: {
        label: "Boring is the feature",
        text: "If a provider incident at 3am produces a clean typed error and a working fallback instead of a page, this layer did its job.",
        tone: "sky",
      },
      check: [
        "Every outbound call has connect and read timeouts.",
        "The endpoint returns typed outcomes rather than raw exceptions.",
      ],
      takeaways: [
        "Treat provider failures as expected; encode retry and fallback policy once.",
        "Typed error outcomes make the UI and the evals possible.",
      ],
    },
  ],
  lab: {
    title: "Lab 01 · Harden the model layer",
    brief:
      "Take a working prompt and turn it into an endpoint with a versioned template, a schema contract, a repair retry, a typed fallback, a context budget, a pinned model, and a measured cost per successful task.",
    steps: [
      {
        title: "Extract and version the prompt",
        text: "Move the prompt out of code into prompts/ with a version id. Keep system, developer, and user messages in separate channels. Make the previous version loadable by id.",
      },
      {
        title: "Add the schema contract",
        text: "Define the output with Pydantic or zod. Use the provider's structured-output or tool mode. Validate before anything downstream reads it.",
      },
      {
        title: "Build the repair + fallback path",
        text: "On a validation error, retry once with the error text attached. On a second failure, return a typed fallback object with a reason code. Test both paths by forcing malformed output.",
      },
      {
        title: "Budget and cache",
        text: "Add a context budget that fails early on overflow, reserve output tokens, and order the prompt so the stable prefix is first. Log cached vs fresh input tokens.",
      },
      {
        title: "Measure cost per success",
        text: "Log one Attempt per call and compute cost per successful task across a 20-case run. Compare a small model against a larger one on the same run.",
      },
      {
        title: "Prove the gate",
        text: "Write down: the schema, the prompt version, the pinned model, the fallback, and cost per successful task. If any is missing, the stage is not done.",
      },
    ],
  },
};
