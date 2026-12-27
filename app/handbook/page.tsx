import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckIcon } from "@/components/icons";
import { FlowDiagram } from "@/components/flow-diagram";
import { PageHeader, SectionHeading, ToneBadge } from "@/components/ui";
import { modules } from "@/lib/content";
import { flows } from "@/lib/diagrams";
import { stats } from "@/lib/site";

export const metadata: Metadata = {
  title: "Handbook — all modules",
  description:
    "Six modules covering the full path from AI foundations to the model layer, retrieval, agents, evals, memory, and shipping.",
};

export default function HandbookPage() {
  return (
    <>
      <PageHeader
        kicker="The handbook"
        title="Learn AI engineering from A to Z,"
        em="one gate at a time."
        lede="Six modules, each ending at a gate you can pass with evidence. Start at the beginning if the vocabulary is new, or jump straight to the stage where your system is failing."
      />

      <div className="container-page py-12 md:py-16">
        <div className="grid gap-5 lg:grid-cols-3">
          {[
            ["How to use this", "Read a lesson, study the flow and chart, then run the lab. Mark lessons complete to track progress. Each module's gate tells you when the layer is actually done."],
            ["How it is organised", `${stats.lessons} lessons across ${stats.modules} modules, each with a flow diagram, at least one chart, code in Python and TypeScript, a lab, and a quiz.`],
            ["How to go deeper", "The Signal Desk project applies every module to one deployable Next.js app. The checklist is the same gates, as tickable items."],
          ].map(([title, text]) => (
            <div key={title} className="card-flat p-5">
              <div className="kicker">{title}</div>
              <p className="mt-2 text-[13.5px] leading-relaxed text-ink2">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <SectionHeading kicker="Stage map" title="The path through the" em="handbook." id="gates" />
          <div className="mt-6">
            <FlowDiagram spec={flows["five-stages"]} />
          </div>
        </div>

        <div className="mt-14 space-y-4">
          {modules.map((m) => (
            <article key={m.slug} className="card-flat overflow-hidden">
              <div className="grid gap-0 md:grid-cols-[0.9fr_1.1fr]">
                <div className="border-b border-line bg-surface2 p-5 md:border-b-0 md:border-r sm:p-6">
                  <div className="flex items-center gap-2">
                    <ToneBadge tone={m.tone}>{m.no === "00" ? "Foundations" : `Stage ${m.no}`}</ToneBadge>
                    <span className="font-mono text-[10.5px] text-ink3">{m.minutes} min read</span>
                  </div>
                  <h2 className="display mt-3 text-[1.7rem] leading-tight text-ink">
                    {m.title} <em>{m.em}</em>
                  </h2>
                  <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink2">{m.tagline}</p>
                  <div className="mt-4 rounded-xl border border-line bg-surface px-3.5 py-3">
                    <div className="kicker">The gate</div>
                    <p className="mt-1 text-[13px] leading-relaxed text-ink">{m.gate}</p>
                  </div>
                </div>
                <div className="flex flex-col p-5 sm:p-6">
                  <div className="kicker">Lessons</div>
                  <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                    {m.lessons.map((l, i) => (
                      <li key={l.id}>
                        <Link
                          href={`/handbook/${m.slug}#${l.id}`}
                          className="group flex items-start gap-2 text-[13px] leading-snug text-ink2 transition-colors hover:text-ink"
                        >
                          <span className="mt-0.5 font-mono text-[10px] text-ink3">{String(i + 1).padStart(2, "0")}</span>
                          <span>{l.title} {l.em}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-ink3">
                      <CheckIcon size={12} /> {m.lessons.length} lessons · {m.quizIds.length} quiz · 1 lab
                    </span>
                    <Link href={`/handbook/${m.slug}`} className="btn btn-primary btn-sm">
                      Open module <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 grid gap-4 md:grid-cols-3">
          <Link href="/checklist" className="card-flat group p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
            <div className="kicker">Companion</div>
            <h3 className="mt-2 font-serif text-xl text-ink">Ship-readiness checklist</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink2">Tick every item against your own build. Progress is saved in your browser.</p>
          </Link>
          <Link href="/project" className="card-flat group p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
            <div className="kicker">Companion</div>
            <h3 className="mt-2 font-serif text-xl text-ink">Signal Desk project</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink2">Apply every module to one deployable Next.js app, week by week.</p>
          </Link>
          <Link href="/cheatsheet" className="card-flat group p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
            <div className="kicker">Companion</div>
            <h3 className="mt-2 font-serif text-xl text-ink">One-page cheat sheet</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-ink2">Pin the five gates and the red flags above your desk, or print it.</p>
          </Link>
        </div>
      </div>
    </>
  );
}
