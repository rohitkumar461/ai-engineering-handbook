"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LogoMark, MenuIcon, XIcon } from "./icons";
import { ThemeToggle } from "./theme-toggle";
import { useProgress } from "./progress";
import { checklistStages } from "@/lib/content/checklist";

const nav = [
  { href: "/handbook", label: "Handbook" },
  { href: "/project", label: "Project" },
  { href: "/checklist", label: "Checklist" },
  { href: "/quiz", label: "Quiz" },
  { href: "/questions", label: "Questions" },
  { href: "/glossary", label: "Glossary" },
  { href: "/cheatsheet", label: "Cheat sheet" },
];

const totalChecks = checklistStages.reduce(
  (n, s) => n + s.groups.reduce((k, g) => k + g.items.length, 0),
  0,
);

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { checklist, ready } = useProgress();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const done = Object.values(checklist).filter(Boolean).length;

  return (
    <header
      className={`no-print sticky top-0 z-50 border-b transition-colors ${
        scrolled ? "border-line bg-paper/90 backdrop-blur-md" : "border-transparent bg-paper/70 backdrop-blur-sm"
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="AI Engineering Handbook home">
          <LogoMark size={26} className="text-ink" />
          <span className="flex flex-col leading-none">
            <span className="text-[13px] font-semibold tracking-tight text-ink">AI Engineering</span>
            <span className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-ink3">Handbook</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {nav.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  active ? "bg-ink text-paper" : "text-ink2 hover:bg-surface2 hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/checklist"
            className="hidden items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] text-ink2 transition-colors hover:border-ink hover:text-ink sm:inline-flex"
            title="Checklist progress"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald opacity-30" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
            </span>
            {ready ? `${done}/${totalChecks}` : `0/${totalChecks}`}
          </Link>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line text-ink2 transition-colors hover:border-ink hover:text-ink lg:hidden"
          >
            {open ? <XIcon size={16} /> : <MenuIcon size={16} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-line bg-paper lg:hidden">
          <nav className="container-page grid grid-cols-2 gap-1.5 py-4" aria-label="Mobile">
            {nav.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-xl px-3 py-2.5 text-sm font-medium ${
                    active ? "bg-ink text-paper" : "bg-surface text-ink2"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
