# AI Engineering Handbook

A complete, deployable learning portal for shipping LLMs, RAG, agents, and evals to production — built from *The AI Engineer's Production Checklist* by Aki Wijesundara, PhD & Manu Jayawardana.

It contains six modules, a six-week build project (Signal Desk), an interactive ship-readiness checklist, quizzes, a senior-level question bank, a glossary, and a one-page cheat sheet — with custom SVG charts, flow diagrams, and copyable Python/TypeScript code at every step.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript
- Tailwind CSS v4 (CSS-first config, no tailwind.config)
- Zero chart libraries: charts and flow diagrams are hand-built SVG/React components
- No database, no auth, no tracking; progress is saved in `localStorage`
- Every page is statically generated, so it deploys to Vercel with zero configuration

## Pages

| Route | What it is |
| --- | --- |
| `/` | Landing page: the premise, the five gates, module grid, project teaser, red flags |
| `/handbook` | Module index and stage map |
| `/handbook/[slug]` | Module page: lessons, flows, charts, code tabs, lab, quiz link |
| `/project` | Signal Desk: a six-week deployable Next.js build project with gates per week |
| `/checklist` | 35-item interactive ship-readiness checklist with saved progress and print view |
| `/quiz` | 35-question quiz across all modules with explanations and per-module sets |
| `/questions` | 40 senior-level open-ended questions with model answers and follow-ups |
| `/glossary` | 47 searchable terms |
| `/cheatsheet` | One-page printable summary of gates, red flags, memory spectrum, and checklist |

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Production build

```bash
npm run build
npm run start
```

## Deploy to Vercel

Option A — CLI:

```bash
npm i -g vercel
vercel        # preview deployment
vercel --prod # production deployment
```

Option B — Git: push the repository to GitHub/GitLab/Bitbucket and import it at https://vercel.com/new. The framework preset is detected automatically (Next.js). No environment variables are required.

## Project structure

```
app/                 # routes, layout, globals.css, sitemap, robots
components/          # charts, flow diagrams, code tabs, quiz, checklist, glossary
lib/content/         # modules, quizzes, questions, glossary, checklist, project
lib/charts.ts        # chart specs (data)
lib/diagrams.ts      # flow diagram specs (nodes + edges)
lib/types.ts         # shared content types
```

## Editing content

All teaching content lives in `lib/content/` as typed data. To add a lesson, append to the module's `lessons` array; to add a chart, add a spec to `lib/charts.ts` and reference its key from the lesson's `chart` field; diagrams work the same way via `lib/diagrams.ts` and the `flow` field.

## Attribution

Adapted from *The AI Engineer's Production Checklist* by Aki Wijesundara, PhD & Manu Jayawardana (Snapdrum, The AI Internship). All explanations, diagrams, code, labs, and the Signal Desk project are original teaching material.
