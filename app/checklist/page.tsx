import type { Metadata } from "next";
import Link from "next/link";
import { ChecklistBoard } from "@/components/checklist-board";
import { ArrowRight } from "@/components/icons";
import { PageHeader } from "@/components/ui";
import { redFlags, shipGates } from "@/lib/content/checklist";

export const metadata: Metadata = {
  title: "Ship-readiness checklist",
  description:
    "Run this against your build. Thirty-five tickable items across five stages, with progress saved in your browser and a print view for your PR template.",
};

export default function ChecklistPage() {
  return (
    <>
      <PageHeader
        kicker="Pre-flight · your system"
        title="Run this against"
        em="your build."
        lede="Print this, or paste it into your pull-request template. Tick a box only when it is true in code, not in intention. Every item links back to the module that explains it."
      >
        <div className="flex flex-wrap gap-3">
          <Link href="/handbook" className="btn btn-primary">
            Read the modules <ArrowRight size={15} />
          </Link>
          <Link href="/cheatsheet" className="btn btn-ghost">
            One-page cheat sheet
          </Link>
        </div>
      </PageHeader>

      <div className="container-page py-10 md:py-14">
        <div className="mb-10 grid gap-3 md:grid-cols-5">
          {shipGates.map((g) => (
            <a key={g.no} href={`#stage-${g.no}`} className="card-flat p-3.5 transition-all hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex items-center justify-between">
                <span className="font-serif text-xl italic text-ink3">{g.no}</span>
                <ArrowRight size={13} className="text-ink3" />
              </div>
              <div className="mt-1.5 text-[12.5px] font-semibold text-ink">{g.stage}</div>
              <div className="mt-1 text-[11px] leading-snug text-ink3">{g.gate}</div>
            </a>
          ))}
        </div>

        <ChecklistBoard />

        <div className="mt-12 rounded-2xl border border-rose/25 bg-rosesoft/40 p-5 sm:p-6">
          <div className="kicker" style={{ color: "var(--rose)" }}>Red flags: you are not ready if</div>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {redFlags.map((f) => (
              <li key={f} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-ink">
                <span className="mt-1 inline-block h-2 w-2 shrink-0 rotate-45 bg-rose" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
