import type { Metadata } from "next";
import Link from "next/link";
import { ChartFigure } from "@/components/chart-figure";
import { FlowDiagram } from "@/components/flow-diagram";
import { PhaseCard, ProjectProgress } from "@/components/phase-card";
import { CodeTabs } from "@/components/code-tabs";
import { ArrowRight, CheckIcon } from "@/components/icons";
import { Kicker, PageHeader, SectionHeading } from "@/components/ui";
import { projectIntro, projectPhases } from "@/lib/content/project";
import { charts } from "@/lib/charts";
import { flows } from "@/lib/diagrams";

export const metadata: Metadata = {
  title: "Signal Desk — the six-week build project",
  description:
    "A deployable Next.js project that exercises every gate in the handbook: RAG, an agent with approvals, evals in CI, durable runs, and a kill switch on Vercel.",
};

export default function ProjectPage() {
  const phaseIds = projectPhases.map((p) => p.id);

  return (
    <>
      <PageHeader
        kicker="The build project"
        title="Signal Desk:"
        em="a production AI support engineer."
        lede={projectIntro.pitch}
      >
        <div className="flex flex-wrap gap-3">
          <Link href="#weeks" className="btn btn-primary">
            Start week 1 <ArrowRight size={15} />
          </Link>
          <Link href="/checklist" className="btn btn-ghost">
            Ship-readiness checklist
          </Link>
        </div>
      </PageHeader>

      <div className="container-page py-12 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <SectionHeading kicker="Why build it" title="Reading teaches the words. Building teaches the" em="job." />
            <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink2">{projectIntro.why}</p>
            <div className="mt-6 card-flat overflow-hidden">
              <div className="border-b border-line bg-surface2 px-4 py-2.5">
                <Kicker>Stack</Kicker>
              </div>
              <dl className="divide-y divide-line">
                {projectIntro.stack.map((s) => (
                  <div key={s.label} className="flex gap-4 px-4 py-2.5">
                    <dt className="w-28 shrink-0 font-mono text-[11px] uppercase tracking-wider text-ink3">{s.label}</dt>
                    <dd className="text-[13px] leading-relaxed text-ink2">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <div className="space-y-5">
            <ChartFigure spec={charts["eval-funnel"]} />
            <div className="card-flat p-5">
              <Kicker>Final demo</Kicker>
              <ul className="mt-3 space-y-2.5">
                {projectIntro.finalDemo.map((d) => (
                  <li key={d} className="flex gap-2.5 text-[13.5px] leading-relaxed text-ink2">
                    <CheckIcon size={14} className="mt-0.5 shrink-0 text-emerald" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14">
          <SectionHeading kicker="Build order" title="Six weeks, six gates." />
          <div className="mt-6">
            <FlowDiagram spec={flows["build-order"]} />
          </div>
        </div>

        <div className="mt-14 grid gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div id="weeks" className="scroll-mt-24">
            <SectionHeading kicker="Week by week" title="The build," em="step by step." />
            <div className="mt-6 space-y-4">
              {projectPhases.map((p, i) => (
                <PhaseCard key={p.id} phase={p} index={i} />
              ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-4">
              <ProjectProgress ids={phaseIds} />
              <div className="card-flat overflow-hidden" id="layout">
                <div className="border-b border-line bg-surface2 px-4 py-2.5">
                  <Kicker>Repo layout</Kicker>
                </div>
                <pre className="code-scroll bg-codebg px-4 py-4 font-mono text-[11px] leading-[1.6] text-codeink">
                  {projectIntro.repoLayout}
                </pre>
              </div>
              <div className="card-flat p-4">
                <Kicker>Deploy notes</Kicker>
                <ul className="mt-2.5 space-y-2 text-[12.5px] leading-relaxed text-ink2">
                  <li className="flex gap-2"><CheckIcon size={13} className="mt-0.5 shrink-0 text-emerald" /> Secrets are server-only; never prefix with NEXT_PUBLIC_.</li>
                  <li className="flex gap-2"><CheckIcon size={13} className="mt-0.5 shrink-0 text-emerald" /> Prompt version and model id live in env, so rollback is instant.</li>
                  <li className="flex gap-2"><CheckIcon size={13} className="mt-0.5 shrink-0 text-emerald" /> Long agent runs checkpoint to Postgres; they never outlive the function.</li>
                  <li className="flex gap-2"><CheckIcon size={13} className="mt-0.5 shrink-0 text-emerald" /> The eval workflow is a required check before merge.</li>
                </ul>
              </div>
            </div>
          </aside>
        </div>

        <div className="mt-14">
          <SectionHeading kicker="Reference implementation" title="A few files to anchor" em="the build." />
          <div className="mt-6 grid gap-5 lg:grid-cols-2">
            <CodeTabs
              caption="The config that pins model, prompt version, and the kill switch."
              tabs={[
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
              ]}
            />
            <CodeTabs
              caption="The kill switch is checked before any model call."
              tabs={[
                {
                  label: "app/api/answer/route.ts",
                  lang: "typescript",
                  code: `import { NextResponse } from "next/server";
import { config } from "@/lib/config";
import { answerQuestion } from "@/lib/answer";
import { deterministicFallback } from "@/lib/fallback";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: Request) {
  if (config.AI_ENABLED !== "true") {
    return NextResponse.json(deterministicFallback(await req.json()), { status: 200 });
  }
  try {
    const body = await req.json();
    const result = await answerQuestion(body.question, {
      modelId: config.MODEL_ID,
      promptVersion: config.PROMPT_VERSION,
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(JSON.stringify({ event: "answer_failed", message: String(err) }));
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}`,
                },
              ]}
            />
          </div>
        </div>
      </div>
    </>
  );
}
