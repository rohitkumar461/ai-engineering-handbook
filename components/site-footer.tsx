import Link from "next/link";
import { LogoMark } from "./icons";
import { site } from "@/lib/site";

const cols = [
  {
    title: "Learn",
    links: [
      { href: "/handbook", label: "Handbook modules" },
      { href: "/handbook/foundations", label: "Start: Foundations" },
      { href: "/glossary", label: "Glossary" },
      { href: "/cheatsheet", label: "Cheat sheet" },
    ],
  },
  {
    title: "Practice",
    links: [
      { href: "/project", label: "Signal Desk project" },
      { href: "/checklist", label: "Ship-readiness checklist" },
      { href: "/quiz", label: "Quizzes" },
      { href: "/questions", label: "Question bank" },
    ],
  },
  {
    title: "Reference",
    links: [
      { href: "/handbook#gates", label: "The five gates" },
      { href: "/cheatsheet", label: "One-page cheat sheet" },
      { href: "/glossary", label: "Glossary" },
      { href: "/api/meta", label: "Site metadata (JSON)" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="no-print mt-24 border-t border-line bg-paper2">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_2fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <LogoMark size={28} className="text-ink" />
              <div>
                <div className="font-serif text-lg text-ink">{site.short}</div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink3">
                  From prototype to shipped
                </div>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink2">
              A complete, deployable learning portal for shipping LLMs, RAG, agents, and evals:
              six modules, a six-week build project, an interactive checklist, quizzes, and a
              senior-level question bank.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {cols.map((col) => (
              <div key={col.title}>
                <div className="kicker mb-3">{col.title}</div>
                <ul className="space-y-2">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sm text-ink2 transition-colors hover:text-ink">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="hairline my-8" />
        <div className="flex flex-col gap-3 text-xs text-ink3 sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-2xl leading-relaxed">{site.sourceNote}</p>
          <p className="font-mono uppercase tracking-[0.14em]">Built for Vercel · Static · No tracking</p>
        </div>
      </div>
    </footer>
  );
}
