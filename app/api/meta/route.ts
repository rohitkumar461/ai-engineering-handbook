import { NextResponse } from "next/server";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return NextResponse.json({
    name: site.name,
    description: site.description,
    source: site.sourceNote,
    pages: [
      "/",
      "/handbook",
      "/handbook/foundations",
      "/handbook/model-layer",
      "/handbook/retrieval",
      "/handbook/agents",
      "/handbook/evals",
      "/handbook/memory",
      "/project",
      "/checklist",
      "/quiz",
      "/questions",
      "/glossary",
      "/cheatsheet",
    ],
    stages: [
      "01 The model behind an API",
      "02 Retrieval that earns its place",
      "03 Agents that stay in bounds",
      "04 Evals, the TRACE loop",
      "05 Memory and shipping",
    ],
  });
}
