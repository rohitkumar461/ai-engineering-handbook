import type { Module } from "../types";

export const evals: Module = {
  slug: "evals",
  no: "04",
  stage: "Stage 04",
  title: "Evals: close the",
  em: "TRACE loop",
  tagline:
    "You cannot improve what you cannot see, and you cannot ship safely on a number you never wrote down. TRACE turns real failures into permanent guardrails.",
  intro: [
    "An eval is a test for a non-deterministic system. The TRACE loop is how evals get created from reality rather than imagination: Trace everything, Read traces by hand, Analyze failures into modes, Codify each mode as an eval, Enforce in CI.",
    "This module also covers the two evals teams skip — a calibrated LLM judge and trajectory evals — and how to put the whole thing in CI so a regression cannot merge.",
  ],
  tone: "emerald",
  minutes: 62,
  gate: "A regression set runs in CI and gates every deploy. The judge is calibrated to human labels on a sample, and agent trajectories are checked.",
  source: "The AI Engineer's Production Checklist · Stage 04",
  quizIds: ["m4q1", "m4q2", "m4q3", "m4q4", "m4q5", "m4q6"],
  lessons: [
    {
      id: "trace",
      kicker: "Lesson 04.1",
      title: "TRACE, the whole",
      em: "loop",
      summary:
        "Trace, Read, Analyze, Codify, Enforce. A loop, not a phase. Every real failure becomes a permanent guardrail.",
      body: [
        "Most teams treat evals as a one-time test suite written before launch. The TRACE loop is different: it starts from production traces, not from imagination. You cannot eval what you did not capture, and you cannot fix what you never read.",
        "The loop has five moves. Trace: instrument everything — full inputs, outputs, tool calls, intermediate steps. Read: read traces by hand; error analysis comes before dashboards. Analyze: cluster failures into modes and quantify them; fix the dominant mode, not the loudest anecdote. Codify: turn each failure mode into an eval case, with code checks for hard constraints and an LLM judge with a rubric for the fuzzy ones. Enforce: run the eval set in CI and gate every deploy; a change that regresses the set does not merge.",
      ],
      flow: "trace-loop",
      table: {
        head: ["Step", "What you do", "Output artefact"],
        rows: [
          ["T · Trace", "Instrument inputs, outputs, tool calls, steps", "Searchable trace store with run ids"],
          ["R · Read", "Read traces by hand, name real failures", "A list of concrete failure examples"],
          ["A · Analyze", "Cluster failures into modes, count them", "Ranked failure modes with frequencies"],
          ["C · Codify", "Write one eval per mode; code checks + judge", "A versioned regression set"],
          ["E · Enforce", "Run in CI, block merges on regression", "A required status check on every PR"],
        ],
        caption: "Each step has an artefact. If a step produces nothing you can point to, it did not happen.",
      },
      callout: {
        label: "The gate for Stage 04",
        text: "A regression set runs in CI and gates every deploy. Not a dashboard someone checks on Fridays — a required check that blocks the merge button.",
        tone: "emerald",
      },
      check: [
        "Every request produces a trace with inputs, outputs, and steps.",
        "I have read at least twenty real traces by hand and named the failures.",
      ],
      takeaways: [
        "TRACE starts from real traces, not from a test suite written in advance.",
        "Each step produces an artefact; the last one is a required CI check.",
      ],
    },
    {
      id: "instrument",
      kicker: "Lesson 04.2",
      title: "Instrument everything you will later",
      em: "wish you had",
      summary:
        "Log full inputs, outputs, tool calls, and intermediate steps. You cannot eval what you did not capture.",
      body: [
        "Tracing is the cheapest insurance in the system and the most annoying to retrofit. When a bug is reported three weeks later, the trace either has the full prompt, the retrieved chunk ids, the tool arguments, and the model version, or you are guessing.",
        "Log one structured record per model call and one per run. Include request id, run id, prompt version, model id, input tokens, output tokens, cached tokens, latency, cost, outcome, and the full input and output. Redact secrets and PII at the logging boundary, and put a retention policy on the store.",
      ],
      code: {
        caption: "One trace record per model call, with redaction at the boundary",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `import json, time, uuid

SENSITIVE = ("password", "token", "card_number", "ssn")

def redact(obj):
    if isinstance(obj, dict):
        return {k: ("[redacted]" if k.lower() in SENSITIVE else redact(v)) for k, v in obj.items()}
    if isinstance(obj, list):
        return [redact(x) for x in obj]
    return obj

def trace_call(run_id: str, prompt_version: str, model: str, messages: list[dict], response: dict, latency_ms: int, outcome: str) -> dict:
    usage = response.get("usage", {})
    record = {
        "trace_id": str(uuid.uuid4()),
        "run_id": run_id,
        "ts": time.time(),
        "prompt_version": prompt_version,
        "model": model,
        "messages": redact(messages),
        "output": redact(response.get("output")),
        "tool_calls": response.get("tool_calls", []),
        "input_tokens": usage.get("prompt_tokens"),
        "cached_tokens": usage.get("prompt_tokens_details", {}).get("cached_tokens", 0),
        "output_tokens": usage.get("completion_tokens"),
        "latency_ms": latency_ms,
        "outcome": outcome,   # success | repaired | fallback | refused | error
    }
    log.info(json.dumps(record))
    return record`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `type TraceRecord = {
  traceId: string;
  runId: string;
  promptVersion: string;
  model: string;
  inputTokens: number;
  cachedTokens: number;
  outputTokens: number;
  latencyMs: number;
  costUsd: number;
  outcome: "success" | "repaired" | "fallback" | "refused" | "error";
  toolCalls: { name: string; args: unknown; ok: boolean }[];
};

export function emitTrace(r: TraceRecord) {
  // One JSON line per call; shipped to your trace store by the log pipeline.
  console.log(JSON.stringify({ ...r, ts: Date.now() }));
}

export function withTiming<T>(fn: () => Promise<T>) {
  const started = performance.now();
  return fn().finally(() => {
    const latencyMs = Math.round(performance.now() - started);
    void latencyMs;
  });
}`,
          },
        ],
      },
      callout: {
        label: "You cannot eval what you did not capture",
        text: "A trace without the retrieved chunk ids cannot answer 'did retrieval fail or did generation fail'. Log the ids, not just the text.",
        tone: "sky",
      },
      check: [
        "Every model call emits a structured trace with inputs, outputs, and usage.",
        "Traces record prompt version, model id, and retrieved chunk ids.",
      ],
      takeaways: [
        "Instrument everything: inputs, outputs, tool calls, steps, versions.",
        "Redact sensitive fields at the logging boundary.",
      ],
    },
    {
      id: "read",
      kicker: "Lesson 04.3",
      title: "Read traces by hand before you build",
      em: "dashboards",
      summary:
        "Error analysis comes before dashboards. Read real failures, cluster them into modes, and fix the dominant mode, not the loudest anecdote.",
      body: [
        "Dashboards show you averages. Averages hide the failures that matter, because the interesting failures are rare and specific. The checklist is blunt: read the traces by hand. Twenty to fifty traces a week is enough to see the patterns, and it takes less time than building a dashboard nobody reads.",
        "As you read, write down each failure in one sentence: 'when the user asks about refunds for a cancelled order, retrieval returns the shipping policy chunk'. Then group the sentences into modes and count them. Fix the mode with the highest count times severity. That is error analysis, and it is how the eval set gets its cases.",
      ],
      chart: "eval-funnel",
      points: [
        {
          label: "READ",
          text: "Read the traces by hand. Real failures, not aggregate scores. Error analysis comes before dashboards.",
        },
        {
          label: "SAMPLE DELIBERATELY",
          text: "Include recent failures, low-confidence answers, refusals, fallbacks, and a random slice of successes to catch false positives.",
        },
        {
          label: "ONE SENTENCE PER FAILURE",
          text: "Name the input, the wrong behaviour, and the step where it went wrong. 'It was bad' is not a finding.",
        },
        {
          label: "COUNT THE MODES",
          text: "Rank modes by frequency x severity. Fix the dominant mode first; the loudest anecdote is often a one-off.",
        },
      ],
      callout: {
        label: "Error analysis is a weekly habit",
        text: "Thirty minutes a week reading traces beats any dashboard. It keeps you close to the actual inputs users send and gives the eval set its next cases for free.",
        tone: "emerald",
      },
      check: [
        "I have read real traces this week and written failure sentences.",
        "I have a ranked list of failure modes with counts.",
      ],
      takeaways: [
        "Read traces by hand; dashboards come later.",
        "Cluster failures into modes and fix the dominant one.",
      ],
    },
    {
      id: "codify",
      kicker: "Lesson 04.4",
      title: "Codify each mode as an",
      em: "eval case",
      summary:
        "Code checks for hard constraints, an LLM judge with a rubric for the fuzzy ones. A case is input, expected behaviour, and a checker.",
      body: [
        "An eval case is input plus expected behaviour plus a checker. Hard constraints — valid schema, citation ids in the retrieved set, correct tool called, refusal format — are code checks: deterministic, fast, and unambiguous. Fuzzy qualities — helpfulness, tone, whether a summary is faithful — need a judge with a written rubric.",
        "Keep the set small and meaningful. Sixty cases that each represent a real failure mode are worth more than a thousand synthetic ones nobody reads. Version the set alongside the prompt so a pull request shows both the change and the eval delta.",
      ],
      flow: "eval-anatomy",
      chart: "eval-coverage",
      code: {
        caption: "An eval case, a code check, and a judge with a written rubric",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from dataclasses import dataclass
from typing import Callable

@dataclass
class EvalCase:
    id: str
    input: str
    expected: dict            # e.g. {"must_cite": True, "must_refuse": False}
    checker: Callable[[dict, dict], tuple[bool, str]]

def schema_and_citation_check(output: dict, expected: dict) -> tuple[bool, str]:
    if "answer" not in output or "citations" not in output:
        return False, "missing required fields"
    if expected.get("must_cite") and not output["citations"]:
        return False, "expected citations, got none"
    if expected.get("must_refuse") and output["citations"]:
        return False, "expected refusal, got an answer"
    return True, "ok"

JUDGE_RUBRIC = """
Score 1-5 on faithfulness to the provided context:
5 = every claim supported by a cited chunk
4 = all key claims supported, minor imprecision
3 = one unsupported claim that is not central
2 = central claim unsupported or citation mismatch
1 = contradicts the context or invents facts
Return JSON: {"score": int, "reason": str}
"""

def run_case(case: EvalCase, system) -> dict:
    out = system(case.input)
    ok, reason = case.checker(out, case.expected)
    return {"id": case.id, "pass": ok, "reason": reason, "output": out}`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `export type EvalCase = {
  id: string;
  input: string;
  expected: { mustCite?: boolean; mustRefuse?: boolean };
  check: (output: ModelOutput, expected: EvalCase["expected"]) => { pass: boolean; reason: string };
};

export const schemaAndCitationCheck: EvalCase["check"] = (output, expected) => {
  if (!output.answer || !Array.isArray(output.citations)) {
    return { pass: false, reason: "missing required fields" };
  }
  if (expected.mustCite && output.citations.length === 0) {
    return { pass: false, reason: "expected citations, got none" };
  }
  if (expected.mustRefuse && output.citations.length > 0) {
    return { pass: false, reason: "expected refusal, got an answer" };
  }
  return { pass: true, reason: "ok" };
};

export const JUDGE_RUBRIC = \`
Score 1-5 on faithfulness to the provided context:
5 = every claim supported by a cited chunk
4 = all key claims supported, minor imprecision
3 = one unsupported claim that is not central
2 = central claim unsupported or citation mismatch
1 = contradicts the context or invents facts
Return JSON: {"score": int, "reason": str}
\`;`,
          },
        ],
      },
      callout: {
        label: "Code first, judge second",
        text: "Anything a deterministic check can decide should never go to a judge. Judges are slower, cost money, and drift. Reserve them for qualities code cannot express.",
        tone: "emerald",
      },
      check: [
        "Each failure mode from my analysis has at least one eval case.",
        "Hard constraints are checked in code, not by a judge.",
      ],
      takeaways: [
        "A case is input + expected behaviour + checker.",
        "Code checks for hard constraints; a rubric judge for fuzzy qualities.",
      ],
    },
    {
      id: "judge",
      kicker: "Lesson 04.5",
      title: "Calibrate the LLM judge, or it is a vibe with an",
      em: "API bill",
      summary:
        "A judge scores against a written rubric and is calibrated to human labels on a sample. Uncalibrated, it measures nothing.",
      body: [
        "An LLM judge is a model scoring another model's output against a rubric. It is useful for faithfulness, helpfulness, and tone, and it is dangerously easy to trust before it has earned it. A judge that is systematically generous will tell you every change is an improvement.",
        "Calibrate it. Sample 50 to 100 answers, label them yourself against the rubric, and compare judge scores to human labels. Measure agreement, look at the disagreements, and tighten the rubric until the judge agrees on the band that matters. Re-calibrate when the judge model changes.",
      ],
      chart: "judge-calibration",
      table: {
        head: ["Judge failure", "Symptom", "Fix"],
        rows: [
          ["Leniency bias", "Everything scores 4-5", "Anchor the rubric with examples at each level"],
          ["Position bias", "Prefers the first option in pairwise", "Randomise order and average both directions"],
          ["Verbosity bias", "Longer answers score higher", "Score against claims, not length; penalise padding"],
          ["Self-preference", "Favours its own model family", "Use a different model as judge than the one under test"],
          ["Rubric drift", "Scores move with no code change", "Pin the judge model and version the rubric"],
        ],
        caption: "Five ways a judge quietly stops measuring what you think it measures.",
      },
      callout: {
        label: "Calibration is a number",
        text: "Report judge-human agreement on your sample (for example, within-one-point agreement of 85%). If you cannot state that number, the judge is not yet a measurement instrument.",
        tone: "amber",
      },
      check: [
        "My judge scores against a written, versioned rubric.",
        "I have compared judge scores to human labels on at least 50 answers.",
      ],
      takeaways: [
        "A judge must be calibrated to human labels before you trust its scores.",
        "Pin the judge model and version the rubric; re-calibrate on change.",
      ],
    },
    {
      id: "enforce",
      kicker: "Lesson 04.6",
      title: "Enforce in CI: a regression cannot",
      em: "merge",
      summary:
        "Run the eval set in CI and gate every deploy. A change that regresses the set does not merge. That is the whole point.",
      body: [
        "An eval set that runs on a developer's laptop is documentation. An eval set that blocks the merge button is a gate. Wire it into CI as a required status check: every pull request runs the regression set against the pinned prompt and model, and fails if any previously passing case regresses.",
        "Keep the run fast — a few minutes — by running code checks first, caching fixtures, and parallelising judge calls. Report the delta, not just pass/fail: which cases changed, with trace ids, so the author can see exactly what broke. And add a scheduled run that catches drift even when nobody opens a pull request.",
      ],
      chart: "eval-gate",
      code: {
        caption: "A CI gate that fails on any regression and prints the delta",
        tabs: [
          {
            label: "GitHub Actions",
            lang: "yaml",
            code: `name: evals
on:
  pull_request:
  schedule:
    - cron: "0 6 * * *"   # catch drift even with no PR

jobs:
  regression:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - name: Run eval set
        env:
          OPENAI_API_KEY: \${{ secrets.OPENAI_API_KEY }}
          PROMPT_VERSION: \${{ vars.PROMPT_VERSION }}
          MODEL_ID: \${{ vars.MODEL_ID }}
        run: python -m evals.run --set regression --baseline evals/baseline.json --fail-on-regression
      - name: Upload traces
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: eval-traces
          path: evals/out/`,
          },
          {
            label: "Python runner",
            lang: "python",
            code: `import json, sys
from pathlib import Path

def main() -> int:
    baseline = json.loads(Path("evals/baseline.json").read_text())
    results = run_regression_set()          # {case_id: bool}
    regressions = [cid for cid, ok in results.items() if baseline.get(cid) and not ok]
    improvements = [cid for cid, ok in results.items() if not baseline.get(cid) and ok]
    passed = sum(results.values())
    print(f"pass rate: {passed}/{len(results)}")
    for cid in improvements:
        print(f"  + fixed: {cid}")
    for cid in regressions:
        print(f"  - REGRESSION: {cid}")
    if regressions:
        print("Refusing to merge: previously passing cases regressed.")
        return 1
    return 0

if __name__ == "__main__":
    sys.exit(main())`,
          },
        ],
      },
      callout: {
        label: "Report the delta, not a score",
        text: "'82% passing' tells the author nothing. 'Three cases regressed, all in refusal formatting' tells them exactly where to look.",
        tone: "accent",
      },
      check: [
        "The eval set runs as a required check on every pull request.",
        "The CI output names each regressed case with its trace id.",
      ],
      takeaways: [
        "A gate that blocks merges is the difference between evals and documentation.",
        "Run on pull requests and on a schedule to catch drift.",
      ],
    },
  ],
  lab: {
    title: "Lab 04 · Close the TRACE loop",
    brief:
      "Take your Module 01-03 system, instrument it, read 30 traces, name the failure modes, write 25 eval cases, calibrate a judge on 50 answers, and wire it into CI as a required check.",
    steps: [
      {
        title: "Instrument",
        text: "Emit one trace per model call and one per run with inputs, outputs, tool calls, versions, tokens, cost, latency, and outcome. Redact sensitive fields.",
      },
      {
        title: "Read and analyse",
        text: "Run 30 varied inputs including adversarial ones. Read every trace. Write one sentence per failure and cluster them into ranked modes.",
      },
      {
        title: "Codify",
        text: "Write at least one eval case per failure mode. Use code checks for schema, citations, and tool paths; a rubric judge only for faithfulness and helpfulness.",
      },
      {
        title: "Calibrate the judge",
        text: "Label 50 answers by hand against the rubric, compare to judge scores, and record agreement. Adjust the rubric until the disagreements are explainable.",
      },
      {
        title: "Enforce",
        text: "Add a CI workflow that runs the set on every pull request, compares to a stored baseline, and exits non-zero on any regression. Make it a required check.",
      },
    ],
  },
};
