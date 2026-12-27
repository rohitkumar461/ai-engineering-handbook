"use client";

import { useMemo, useState } from "react";
import { glossary } from "@/lib/content/glossary";

export function GlossaryBrowser() {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [letter, setLetter] = useState("All");

  const categories = useMemo(() => ["All", ...Array.from(new Set(glossary.map((g) => g.category)))], []);
  const letters = useMemo(
    () => ["All", ...Array.from(new Set(glossary.map((g) => g.term[0].toUpperCase()))).sort()],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return glossary
      .filter((g) => {
        if (cat !== "All" && g.category !== cat) return false;
        if (letter !== "All" && g.term[0].toUpperCase() !== letter) return false;
        if (q && !`${g.term} ${g.definition} ${(g.related ?? []).join(" ")}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => a.term.localeCompare(b.term));
  }, [query, cat, letter]);

  return (
    <div>
      <div className="card-flat p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms, definitions, related…"
            aria-label="Search glossary"
            className="w-full rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink outline-none placeholder:text-ink3 focus:border-accent md:max-w-sm"
          />
          <div className="tab-scroll flex gap-1.5">
            {categories.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  cat === c ? "bg-ink text-paper" : "bg-surface2 text-ink2 hover:text-ink"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="tab-scroll mt-3 flex gap-1">
          {letters.map((l) => (
            <button
              key={l}
              type="button"
              onClick={() => setLetter(l)}
              className={`h-7 min-w-7 shrink-0 rounded-md px-1.5 font-mono text-[11px] transition-colors ${
                letter === l ? "bg-accent text-white" : "text-ink3 hover:bg-surface2 hover:text-ink"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 text-[12px] text-ink3">
        <span className="font-semibold text-ink">{filtered.length}</span> terms
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {filtered.map((g) => (
          <article key={g.term} id={`term-${g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="card-flat scroll-mt-24 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-[1.15rem] text-ink">{g.term}</h3>
              <span className="rounded-full bg-surface2 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-ink3">{g.category}</span>
            </div>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink2">{g.definition}</p>
            {g.related && g.related.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {g.related.map((r) => (
                  <span key={r} className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-ink3">
                    {r}
                  </span>
                ))}
              </div>
            )}
          </article>
        ))}
      </div>
      {filtered.length === 0 && (
        <div className="card-flat mt-3 p-8 text-center text-sm text-ink2">No terms match that search.</div>
      )}
    </div>
  );
}
