import Link from "next/link";
import { ChartFigure } from "@/components/chart-figure";
import { FlowDiagram } from "@/components/flow-diagram";
import { ArrowRight, CheckIcon, SparkIcon } from "@/components/icons";
import { SectionHeading, ToneBadge } from "@/components/ui";
import { modules } from "@/lib/content";
import { checklistStages, redFlags } from "@/lib/content/checklist";
import { projectPhases } from "@/lib/content/project";
import { charts } from "@/lib/charts";
import { flows } from "@/lib/diagrams";
import { stats } from "@/lib/site";

const toneText: Record<string, string> = {
  accent: "text-accent",
  flame: "text-flame",
  emerald: "text-emerald",
  rose: "text-rose",
  amber: "text-amber",
  sky: "text-sky",
  violet: "text-violet",
};

const toneBorder: Record<string, string> = {
  accent: "hover:border-accent",
  flame: "hover:border-flame",
  emerald: "hover:border-emerald",
  rose: "hover:border-rose",
  amber: "hover:border-amber",
  sky: "hover:border-sky",
  violet: "hover:border-violet",
};

export default function HomePage() {
  const totalChecks = stats.checklist;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-line paper-grain">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="container-page relative py-14 md:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip" style={{ color: "var(--flame)" }}>
                  <SparkIcon size={12} /> Interactive handbook
                </span>
                <span className="chip">From prototype to shipped</span>
              </div>
              <h1 className="display mt-6 text-[2.6rem] leading-[0.98] text-ink sm:text-6xl lg:text-[4.4rem]">
                The AI Engineer&apos;s <em>Production</em> Handbook.
              </h1>
              <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ink2 md:text-[1.15rem]">
                A complete, deployable learning portal for putting LLMs, RAG, agents, and evals into
                production. Six modules, a six-week build project, an interactive checklist, quizzes,
                and a senior-level question bank — with charts, flows, and code at every step.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/handbook/foundations" className="btn btn-primary">
                  Start learning <ArrowRight size={15} />
                </Link>
                <Link href="/project" className="btn btn-ghost">
                  Build the Signal Desk project
                </Link>
                <Link href="/checklist" className="btn btn-ghost">
                  Open the checklist
                </Link>
              </div>
              <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                {[
                  ["Modules", stats.modules],
                  ["Lessons", stats.lessons],
                  ["Quizzes", stats.quiz],
                  ["Checks", totalChecks],
                ].map(([label, value]) => (
                  <div key={String(label)}>
                    <dt className="kicker">{label}</dt>
                    <dd className="font-serif text-3xl text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative">
              <div className="card overflow-hidden p-4">
                <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
                  <span className="kicker">The five gates</span>
                  <span className="font-mono text-[10px] text-ink3">5 stages · 1 gate each</span>
                </div>
                <ol className="mt-3 space-y-2.5">
                  {checklistStages.map((s, i) => (
                    <li key={s.id} className="flex items-start gap-3">
                      <span className="mt-0.5 font-serif text-lg italic text-ink3">{s.no}</span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[13px] font-semibold ${toneText[s.tone]}`}>{s.title}</span>
                        </div>
                        <p className="text-[11.5px] leading-snug text-ink3">{s.gate}</p>
                      </div>
                      <span className="mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-line2 text-ink3">
                        <CheckIcon size={9} />
                      </span>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 rounded-xl border border-line bg-surface2 px-3 py-2.5">
                  <div className="kicker">The pattern underneath all five</div>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink2">
                    Make behaviour observable, write down what good looks like, then put a gate in
                    front of the thing that bites.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PREMISE */}
      <section className="border-b border-line">
        <div className="container-page py-14 md:py-20">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading kicker="00 · The premise" title="The demo works." em="Shipping is another discipline." />
              <div className="prose-body mt-4 max-w-xl">
                <p>
                  A notebook that answers correctly once is a demo. A system that answers correctly on
                  the inputs you have not seen yet, under load, within budget, and without leaking, is
                  a product. This handbook is the distance between the two.
                </p>
                <p>
                  Most AI projects die in that gap, and the model is rarely the reason. The failure is
                  almost always in the plumbing around it: an unvalidated output that crashes a
                  downstream service, a retrieval step nobody measured, an agent that loops forever, a
                  prompt change that silently regressed and shipped on a Friday.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                {["Versioned prompts", "Schema-validated output", "Measured retrieval", "Capped agents", "Calibrated judges", "Kill switch"].map((t) => (
                  <span key={t} className="chip">{t}</span>
                ))}
              </div>
            </div>
            <div className="space-y-5">
              <ChartFigure spec={charts["error-taxonomy"]} />
            </div>
          </div>
        </div>
      </section>

      {/* STAGE MAP */}
      <section className="border-b border-line bg-paper2">
        <div className="container-page py-14 md:py-20">
          <SectionHeading
            kicker="The map"
            title="Five stages, one gate"
            em="each."
            id="map"
          />
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink2">
            Each stage maps to the way a production AI system is actually built, roughly in the order
            the failures arrive. Run a stage&apos;s checklist before you call that layer done. When
            something breaks in production, come back and find the check you skipped.
          </p>
          <div className="mt-7">
            <FlowDiagram spec={flows["five-stages"]} />
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {checklistStages.map((s, i) => {
              const mod = modules.find((m) => m.no === s.no);
              return (
                <Link
                  key={s.id}
                  href={mod ? `/handbook/${mod.slug}` : "/handbook"}
                  className={`card-flat group flex flex-col p-4 transition-all hover:-translate-y-0.5 hover:shadow-card ${toneBorder[s.tone]}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-2xl italic text-ink3">{s.no}</span>
                    <ArrowRight size={15} className="text-ink3 transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </div>
                  <div className={`mt-3 text-[14px] font-semibold leading-snug ${toneText[s.tone]}`}>{s.title}</div>
                  <p className="mt-1.5 flex-1 text-[12px] leading-relaxed text-ink2">{s.gate}</p>
                  <div className="mt-3 font-mono text-[10px] uppercase tracking-wider text-ink3">
                    {mod ? `Module ${mod.no}` : "Module"} · {mod?.lessons.length ?? 0} lessons
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* MODULES */}
      <section className="border-b border-line">
        <div className="container-page py-14 md:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading kicker="The handbook" title="Six modules, from AI to" em="A to Z." />
            <Link href="/handbook" className="btn btn-ghost btn-sm">
              Browse all modules <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => (
              <Link
                key={m.slug}
                href={`/handbook/${m.slug}`}
                className={`card-flat group flex flex-col p-5 transition-all hover:-translate-y-0.5 hover:shadow-card ${toneBorder[m.tone]}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <ToneBadge tone={m.tone}>{m.stage}</ToneBadge>
                  <span className="font-mono text-[10.5px] text-ink3">{m.minutes} min</span>
                </div>
                <h3 className="mt-3 font-serif text-[1.35rem] leading-snug text-ink">
                  {m.title} <em className="italic" style={{ color: `var(--${m.tone === "accent" ? "accent" : m.tone})` }}>{m.em}</em>
                </h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink2">{m.tagline}</p>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                  <span className="font-mono text-[10.5px] text-ink3">
                    {m.lessons.length} lessons · {m.quizIds.length} quiz
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-ink">
                    Open <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* PROJECT TEASER */}
      <section className="border-b border-line bg-paper2">
        <div className="container-page py-14 md:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <SectionHeading kicker="The build" title="Signal Desk: a six-week deployable" em="project." />
              <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink2">
                Reading a checklist teaches you the words. Building a system that passes the checklist
                teaches you the job. Signal Desk is one Next.js project that exercises every gate: a
                RAG assistant over your own docs, an agent that can act on tickets, an eval suite in
                CI, durable runs, and a kill switch — deployed on Vercel.
              </p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {projectPhases.map((p) => (
                  <div key={p.id} className="flex items-start gap-2.5 rounded-xl border border-line bg-surface px-3 py-2.5">
                    <span className="font-mono text-[10.5px] font-semibold text-flame">{p.week}</span>
                    <span className="text-[12.5px] font-medium leading-snug text-ink">{p.title}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/project" className="btn btn-flame">
                  Open the project guide <ArrowRight size={15} />
                </Link>
                <Link href="/project#layout" className="btn btn-ghost">
                  See the repo layout
                </Link>
              </div>
            </div>
            <div>
              <ChartFigure spec={charts["eval-funnel"]} />
            </div>
          </div>
        </div>
      </section>

      {/* PRACTICE HUB */}
      <section className="border-b border-line">
        <div className="container-page py-14 md:py-20">
          <SectionHeading kicker="Practice & reference" title="Test yourself, then" em="ship." />
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: "/checklist",
                title: "Ship-readiness checklist",
                text: `${totalChecks} items across five stages, with progress saved in your browser, detail notes, and a print view for your PR template.`,
                cta: "Open checklist",
                tone: "emerald",
              },
              {
                href: "/quiz",
                title: "Quizzes",
                text: `${stats.quiz} questions across all six modules, with instant explanations and per-module scores.`,
                cta: "Take a quiz",
                tone: "accent",
              },
              {
                href: "/questions",
                title: "Question bank",
                text: `${stats.questions} warm-up to staff-level questions with model answers and follow-ups for interviews or study groups.`,
                cta: "Browse questions",
                tone: "flame",
              },
              {
                href: "/glossary",
                title: "Glossary",
                text: `${stats.terms} terms from token and context window to calibrated judge and kill switch, searchable by category.`,
                cta: "Open glossary",
                tone: "sky",
              },
            ].map((c) => (
              <Link key={c.href} href={c.href} className={`card-flat group flex flex-col p-5 transition-all hover:-translate-y-0.5 hover:shadow-card ${toneBorder[c.tone]}`}>
                <span className={`kicker ${toneText[c.tone]}`}>Practice</span>
                <h3 className="mt-2 font-serif text-xl leading-snug text-ink">{c.title}</h3>
                <p className="mt-2 flex-1 text-[13px] leading-relaxed text-ink2">{c.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink">
                  {c.cta} <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* RED FLAGS */}
      <section>
        <div className="container-page py-14 md:py-20">
          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading kicker="Red flags" title="You are not ready to ship" em="if…" />
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink2">
                Five gates on the way in, six red flags on the way out. If any of these is true of your
                system today, the checklist is telling you exactly where to look next.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/cheatsheet" className="btn btn-primary">
                  Open the one-page cheat sheet <ArrowRight size={15} />
                </Link>
              </div>
            </div>
            <ul className="grid gap-2.5">
              {redFlags.map((f, i) => (
                <li key={f} className="flex items-start gap-3 rounded-xl border border-rose/20 bg-rosesoft/40 px-4 py-3">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose font-mono text-[10px] font-semibold text-white">
                    {i + 1}
                  </span>
                  <span className="text-[13.5px] leading-relaxed text-ink">{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
