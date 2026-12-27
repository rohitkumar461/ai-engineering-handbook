import type { Metadata } from "next";
import Link from "next/link";
import { FlowDiagram } from "@/components/flow-diagram";
import { PrintButton } from "@/components/print-button";
import { ArrowRight } from "@/components/icons";
import { Kicker, PageHeader } from "@/components/ui";
import { checklistStages, redFlags, shipGates } from "@/lib/content/checklist";
import { flows } from "@/lib/diagrams";
import { stats } from "@/lib/site";

export const metadata: Metadata = {
  title: "One-page cheat sheet",
  description:
    "The five gates, the failure taxonomy, the memory spectrum, and the red flags — pin this above your desk or print it for your PR template.",
};

const toneText: Record<string, string> = {
  accent: "text-accent",
  flame: "text-flame",
  emerald: "text-emerald",
  rose: "text-rose",
  amber: "text-amber",
  sky: "text-sky",
  violet: "text-violet",
};

export default function CheatsheetPage() {
  return (
    <>
      <PageHeader
        kicker="Cheat sheet · pin this"
        title="Ship-readiness,"
        em="one page."
        lede="Everything a reviewer needs in a single screen: the five gates, the failure taxonomy, the memory ladder, and the red flags. Print it or keep it open while you build."
      >
        <div className="flex flex-wrap gap-3">
          <PrintButton />
          <Link href="/checklist" className="btn btn-ghost">
            Interactive checklist <ArrowRight size={14} />
          </Link>
        </div>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="card-flat overflow-hidden">
            <div className="border-b border-line bg-surface2 px-4 py-3">
              <Kicker>01 · The five gates</Kicker>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line">
                    <th className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink3">No.</th>
                    <th className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink3">Stage</th>
                    <th className="px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink3">The gate that means ready</th>
                  </tr>
                </thead>
                <tbody>
                  {shipGates.map((g) => (
                    <tr key={g.no} className="border-b border-line last:border-0">
                      <td className="px-4 py-3 font-serif text-xl italic text-ink3">{g.no}</td>
                      <td className={`px-4 py-3 text-[13px] font-semibold ${toneText[g.tone]}`}>{g.stage}</td>
                      <td className="px-4 py-3 text-[13px] leading-relaxed text-ink2">{g.gate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-line bg-surface2 px-4 py-3 text-[12.5px] leading-relaxed text-ink2">
              <span className="font-semibold text-ink">The pattern underneath all five: </span>
              make the behaviour observable, write down what good looks like, then put a gate in front
              of the thing that bites. Demos skip the gates. Products live and die by them.
            </div>
          </section>

          <div className="space-y-6">
            <section className="card-flat overflow-hidden">
              <div className="border-b border-line bg-surface2 px-4 py-3">
                <Kicker>02 · Red flags — you are not ready if</Kicker>
              </div>
              <ul className="divide-y divide-line">
                {redFlags.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 px-4 py-2.5 text-[13px] leading-relaxed text-ink">
                    <span className="mt-1 inline-block h-2 w-2 shrink-0 rotate-45 bg-rose" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card-flat overflow-hidden">
              <div className="border-b border-line bg-surface2 px-4 py-3">
                <Kicker>03 · Memory spectrum</Kicker>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[440px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink3">Level</th>
                      <th className="px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink3">Remembers</th>
                      <th className="px-4 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink3">Reach for it when</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Stateless", "Nothing between calls", "One-shot tasks"],
                      ["Buffer", "Recent turns", "Short conversations"],
                      ["Summary", "Compressed history", "Long sessions, gist matters"],
                      ["Retrieval", "Past facts on demand", "Large history as a corpus"],
                      ["Persistent", "Structured facts, entities", "Recall across sessions"],
                    ].map((r) => (
                      <tr key={r[0]} className="border-b border-line last:border-0">
                        <td className="px-4 py-2.5 text-[13px] font-semibold text-ink">{r[0]}</td>
                        <td className="px-4 py-2.5 text-[12.5px] text-ink2">{r[1]}</td>
                        <td className="px-4 py-2.5 text-[12.5px] text-ink2">{r[2]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </div>

        <div className="mt-6">
          <FlowDiagram spec={flows["five-stages"]} />
        </div>

        <section className="card-flat mt-6 overflow-hidden">
          <div className="border-b border-line bg-surface2 px-4 py-3">
            <Kicker>04 · The full checklist, compact</Kicker>
          </div>
          <div className="grid gap-x-8 gap-y-5 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {checklistStages.map((stage) => (
              <div key={stage.id}>
                <div className={`font-mono text-[10.5px] font-semibold uppercase tracking-[0.14em] ${toneText[stage.tone]}`}>
                  {stage.no} · {stage.title}
                </div>
                <ul className="mt-2 space-y-1.5">
                  {stage.groups.flatMap((g) => g.items).map((item) => (
                    <li key={item.id} className="flex gap-2 text-[12px] leading-snug text-ink2">
                      <span className="mt-1 inline-block h-2.5 w-2.5 shrink-0 rounded-[3px] border border-line2" />
                      <span>
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink">{item.label}</span>{" "}
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <div className="no-print mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface2 p-5">
          <p className="text-[13.5px] text-ink2">
            Prefer to tick items as you go? The interactive checklist saves your progress in this browser.
          </p>
          <Link href="/checklist" className="btn btn-primary btn-sm">
            Open checklist <ArrowRight size={14} />
          </Link>
        </div>

        <p className="mt-6 text-[11.5px] text-ink3">
          {stats.checklist} checklist items · {stats.modules} modules · {stats.lessons} lessons · {stats.quiz} quiz questions · {stats.questions} interview questions
        </p>
      </div>
    </>
  );
}
