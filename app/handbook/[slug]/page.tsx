import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { LessonCard } from "@/components/lesson-card";
import { ChecklistSummary } from "@/components/checklist-widgets";
import { ArrowLeft, ArrowRight, CheckIcon } from "@/components/icons";
import { Kicker, ToneBadge } from "@/components/ui";
import { adjacentModules, getModule, modules } from "@/lib/content";
import { checklistStages } from "@/lib/content/checklist";
import { quizQuestions } from "@/lib/content/quiz";
import type { Tone } from "@/lib/types";

export function generateStaticParams() {
  return modules.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const mod = getModule(slug);
  if (!mod) return {};
  return {
    title: `${mod.stage} · ${mod.title}`,
    description: mod.tagline,
  };
}

const toneStyle: Record<Tone, string> = {
  accent: "text-accent",
  flame: "text-flame",
  emerald: "text-emerald",
  rose: "text-rose",
  amber: "text-amber",
  sky: "text-sky",
  violet: "text-violet",
};

export default async function ModulePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const mod = getModule(slug);
  if (!mod) notFound();

  const { prev, next } = adjacentModules(slug);
  const stage = checklistStages.find((s) => s.no === mod.no);
  const checkIds = stage ? stage.groups.flatMap((g) => g.items.map((i) => i.id)) : [];
  const quizCount = quizQuestions.filter((q) => q.module === mod.slug).length;

  const toc = [
    ...mod.lessons.map((l, i) => ({ id: l.id, label: `${String(i + 1).padStart(2, "0")} · ${l.title} ${l.em ?? ""}`.trim() })),
    { id: "lab", label: `Lab · ${mod.lab.title}` },
    { id: "quiz", label: "Quiz" },
  ];

  return (
    <>
      <header className="border-b border-line paper-grain">
        <div className="container-page py-10 md:py-14">
          <Link href="/handbook" className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink3 hover:text-ink">
            <ArrowLeft size={13} /> All modules
          </Link>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <ToneBadge tone={mod.tone}>{mod.stage}</ToneBadge>
            <span className="chip">{mod.minutes} min</span>
            <span className="chip">{mod.lessons.length} lessons</span>
            <span className="chip">1 lab</span>
          </div>
          <h1 className="display mt-4 max-w-4xl text-[2.3rem] leading-[1.02] text-ink sm:text-5xl md:text-[3.4rem]">
            {mod.title} <em>{mod.em}</em>
          </h1>
          <p className="mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-ink2 md:text-lg">{mod.tagline}</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:max-w-3xl">
            <div className="rounded-xl border border-line bg-surface px-4 py-3">
              <div className="kicker">The gate for this stage</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink">{mod.gate}</p>
            </div>
            <div className="rounded-xl border border-line bg-surface px-4 py-3">
              <div className="kicker">Source</div>
              <p className="mt-1 text-[13.5px] leading-relaxed text-ink2">{mod.source}</p>
            </div>
          </div>
        </div>
      </header>

      <div className="container-page py-10 md:py-14">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_250px]">
          <div className="min-w-0">
            <div className="prose-body mb-10 max-w-3xl">
              {mod.intro.map((p, i) => (
                <p key={i} className={i === 0 ? "text-[1.08rem] text-ink" : undefined}>
                  {p}
                </p>
              ))}
            </div>

            <div className="space-y-16">
              {mod.lessons.map((lesson, i) => (
                <LessonCard key={lesson.id} lesson={lesson} moduleSlug={mod.slug} index={i} />
              ))}
            </div>

            {/* LAB */}
            <section id="lab" className="card-flat mt-6 scroll-mt-24 overflow-hidden">
              <div className="border-b border-line bg-surface2 px-5 py-4">
                <Kicker>Hands-on lab</Kicker>
                <h2 className="display mt-1.5 text-[1.7rem] leading-tight text-ink">{mod.lab.title}</h2>
                <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-ink2">{mod.lab.brief}</p>
              </div>
              <ol className="divide-y divide-line">
                {mod.lab.steps.map((step, i) => (
                  <li key={step.title} className="flex gap-4 px-5 py-4">
                    <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink font-mono text-[11px] font-semibold text-paper">
                      {i + 1}
                    </span>
                    <div>
                      <div className="text-[14px] font-semibold text-ink">{step.title}</div>
                      <p className="mt-1 text-[13.5px] leading-relaxed text-ink2">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="border-t border-line bg-surface2 px-5 py-3.5 text-[12.5px] text-ink2">
                Building the full project? This lab maps to the Signal Desk weeks.{" "}
                <Link href="/project" className="font-semibold text-ink underline decoration-dotted underline-offset-2">
                  Open the project guide
                </Link>
              </div>
            </section>

            {/* QUIZ CTA */}
            <section id="quiz" className="card-flat mt-8 scroll-mt-24 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Kicker>Check the gate</Kicker>
                  <h2 className="display mt-1.5 text-[1.6rem] leading-tight text-ink">
                    {quizCount} questions on {mod.stage.toLowerCase()}.
                  </h2>
                  <p className="mt-1.5 max-w-xl text-[13.5px] leading-relaxed text-ink2">
                    Instant explanations, no sign-in, score saved in your browser. Aim for 90% before you move on.
                  </p>
                </div>
                <Link href={`/quiz?module=${mod.slug}`} className="btn btn-primary">
                  Take the module quiz <ArrowRight size={15} />
                </Link>
              </div>
            </section>

            {/* PREV / NEXT */}
            <nav className="mt-10 grid gap-3 sm:grid-cols-2" aria-label="Module navigation">
              {prev ? (
                <Link href={`/handbook/${prev.slug}`} className="card-flat group p-4 transition-all hover:-translate-y-0.5 hover:shadow-card">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-ink3">
                    <ArrowLeft size={12} /> Previous
                  </span>
                  <div className="mt-1 font-serif text-lg text-ink">{prev.title} {prev.em}</div>
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link href={`/handbook/${next.slug}`} className="card-flat group p-4 text-right transition-all hover:-translate-y-0.5 hover:shadow-card">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-ink3">
                    Next <ArrowRight size={12} />
                  </span>
                  <div className="mt-1 font-serif text-lg text-ink">{next.title} {next.em}</div>
                </Link>
              ) : (
                <Link href="/project" className="card-flat group p-4 text-right transition-all hover:-translate-y-0.5 hover:shadow-card">
                  <span className="inline-flex items-center justify-end gap-1.5 font-mono text-[10.5px] uppercase tracking-wider text-ink3">
                    Next <ArrowRight size={12} />
                  </span>
                  <div className="mt-1 font-serif text-lg text-ink">Build the Signal Desk project</div>
                </Link>
              )}
            </nav>
          </div>

          {/* SIDEBAR */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <div className="card-flat p-4">
                <div className="kicker">On this page</div>
                <ul className="mt-2.5 space-y-1.5">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a
                        href={`#${t.id}`}
                        className="block border-l border-line pl-3 text-[12.5px] leading-snug text-ink2 transition-colors hover:border-accent hover:text-ink"
                      >
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              {checkIds.length > 0 && (
                <>
                  <ChecklistSummary ids={checkIds} />
                  <Link href="/checklist" className="btn btn-ghost btn-sm w-full">
                    Open full checklist
                  </Link>
                </>
              )}
              <div className={`card-flat p-4 ${toneStyle[mod.tone]}`}>
                <div className="kicker">Stage gate</div>
                <p className="mt-1.5 flex gap-2 text-[12.5px] leading-relaxed text-ink2">
                  <CheckIcon size={13} className="mt-0.5 shrink-0" />
                  <span>{mod.gate}</span>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
