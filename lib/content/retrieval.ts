import type { Module } from "../types";

export const retrieval: Module = {
  slug: "retrieval",
  no: "02",
  stage: "Stage 02",
  title: "Retrieval that earns",
  em: "its place",
  tagline:
    "Retrieval is the default answer to 'the model does not know our data', and it is wrong about as often as it is right. Measure it, or skip it.",
  intro: [
    "RAG fails at retrieval far more often than at generation. If the right passage is not in the context, no prompt can recover it. So this module is about building an index worth querying, measuring recall before you tune anything else, and knowing when not to use retrieval at all.",
    "You will build a hybrid retriever with a reranker, measure recall@k on a labelled set, and wire grounded generation that cites or refuses.",
  ],
  tone: "sky",
  minutes: 56,
  gate: "Retrieval quality is measured on a labelled set (recall@k, MRR) before any generation prompt is tuned. Hybrid search is fused and reranked.",
  source: "The AI Engineer's Production Checklist · Stage 02",
  quizIds: ["m2q1", "m2q2", "m2q3", "m2q4", "m2q5", "m2q6"],
  lessons: [
    {
      id: "when",
      kicker: "Lesson 02.1",
      title: "When to reach for RAG — and when to",
      em: "skip it",
      summary:
        "RAG earns its complexity only when the corpus is large, changing, private, and citable. Otherwise context, SQL, or a tool fits better.",
      body: [
        "Retrieval is a system with its own failure modes: chunking, embedding drift, index freshness, stale documents, and ranking errors. You pay that complexity whether or not it helps. So the first question is not 'how do I build RAG' but 'does this problem actually need it'.",
        "Reach for RAG when the corpus is large, changing, or private; when answers live in specific passages you can cite; when freshness matters and the index updates; and when grounding and citations are a hard requirement. Skip it when the corpus is small and stable enough to put in context, when the answer needs the whole document rather than snippets, when the data is structured and a SQL query or tool is more accurate, or when you have not yet shown that retrieval helps at all.",
      ],
      table: {
        head: ["Reach for RAG", "Skip RAG"],
        rows: [
          ["The corpus is large, changing, or private", "The corpus is small and stable — put it in context"],
          ["Answers live in specific passages you can cite", "The answer needs the whole document, not snippets"],
          ["Freshness matters and the index updates", "The data is structured — query it with SQL or a tool"],
          ["Grounding and citations are a hard requirement", "You have not yet shown retrieval helps at all"],
        ],
        caption: "The two-column test from the checklist. If three or more left-hand rows are false, you probably do not need RAG yet.",
      },
      callout: {
        label: "Prove it before you build it",
        text: "Take 30 real questions. First answer them with the whole corpus in context (if it fits). Then with retrieval. If retrieval does not beat the baseline on a labelled set, you have saved yourself a subsystem.",
        tone: "sky",
      },
      check: [
        "I can state which of the four RAG conditions my use case meets.",
        "I have compared retrieval against a whole-context or SQL baseline.",
      ],
      takeaways: [
        "RAG is a complexity purchase; make it earn its place.",
        "Structured data wants SQL or a tool, not embeddings.",
      ],
    },
    {
      id: "chunk",
      kicker: "Lesson 02.2",
      title: "Build the index: chunk on",
      em: "meaning",
      summary:
        "Chunks follow semantic boundaries with light overlap and carry metadata: source, section, date. Not fixed character counts.",
      body: [
        "Chunking is the cheapest retrieval lever you have. Fixed character windows slice through tables, headings, and mid-sentence, so the retrieved fragment is technically relevant and practically useless. Split on document structure instead: headings, paragraphs, list items, table rows. Add a light overlap so a sentence that straddles a boundary appears whole in at least one chunk.",
        "Every chunk carries metadata: source, section path, date, and a stable id. The metadata is not decoration. It powers filtered retrieval ('only docs from 2026'), citation rendering, freshness ranking, and the ability to delete or update a document without rebuilding the world.",
      ],
      chart: "chunking",
      points: [
        {
          label: "CHUNK",
          text: "Chunks follow semantic boundaries (headings, paragraphs) with light overlap, not fixed character counts. Each chunk carries metadata: source, section, date.",
        },
        {
          label: "STRUCTURE FIRST",
          text: "Parse the document before you split it. Preserve heading paths so a chunk knows where it lives in the document.",
        },
        {
          label: "STABLE IDS",
          text: "Derive chunk ids from document id plus content hash. Re-ingesting an unchanged document should be a no-op, not a duplicate.",
        },
        {
          label: "METADATA FILTERS",
          text: "Store source, section, date, and access scope. Filter before you search, so users never retrieve documents they cannot see.",
        },
      ],
      code: {
        caption: "Semantic chunking with heading-aware metadata",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `import hashlib
from dataclasses import dataclass

@dataclass
class Chunk:
    id: str
    text: str
    source: str
    section: str
    date: str
    content_hash: str

def chunk_markdown(doc_id: str, source: str, date: str, text: str, max_chars: int = 1400) -> list[Chunk]:
    chunks: list[Chunk] = []
    section_path: list[str] = []
    buffer: list[str] = []

    def flush() -> None:
        body = "\\n".join(buffer).strip()
        if not body:
            return
        h = hashlib.sha256(body.encode()).hexdigest()[:16]
        chunks.append(Chunk(
            id=f"{doc_id}:{h}",
            text=body,
            source=source,
            section=" > ".join(section_path) or "root",
            date=date,
            content_hash=h,
        ))
        buffer.clear()

    for line in text.splitlines():
        if line.startswith("#"):
            flush()
            level = len(line) - len(line.lstrip("#"))
            section_path = section_path[: level - 1] + [line.lstrip("# ").strip()]
        elif sum(len(x) for x in buffer) > max_chars:
            flush()
            # Light overlap: carry the last line into the next chunk.
            buffer.append(line)
        else:
            buffer.append(line)
    flush()
    return chunks`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `import { createHash } from "node:crypto";

export type Chunk = {
  id: string;
  text: string;
  source: string;
  section: string;
  date: string;
  contentHash: string;
};

export function chunkMarkdown(docId: string, source: string, date: string, text: string, maxChars = 1400): Chunk[] {
  const chunks: Chunk[] = [];
  let sectionPath: string[] = [];
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join("\\n").trim();
    if (!body) return;
    const hash = createHash("sha256").update(body).digest("hex").slice(0, 16);
    chunks.push({
      id: \`\${docId}:\${hash}\`,
      text: body,
      source,
      section: sectionPath.join(" > ") || "root",
      date,
      contentHash: hash,
    });
    buffer = [];
  };

  for (const line of text.split(/\\r?\\n/)) {
    if (line.startsWith("#")) {
      flush();
      const level = line.length - line.trimStart().length;
      sectionPath = [...sectionPath.slice(0, level - 1), line.replace(/^#+\\s*/, "").trim()];
    } else if (buffer.join("\\n").length > maxChars) {
      flush();
      buffer.push(line);
    } else {
      buffer.push(line);
    }
  }
  flush();
  return chunks;
}`,
          },
        ],
      },
      callout: {
        label: "Chunk for the question, not the document",
        text: "A chunk should contain enough to answer one plausible question on its own. If a chunk needs the previous chunk to make sense, your boundary is wrong.",
        tone: "emerald",
      },
      check: [
        "My chunker splits on structure, not a fixed character count.",
        "Every chunk carries source, section, date, and a stable id.",
      ],
      takeaways: [
        "Semantic chunking plus metadata is the foundation of retrieval quality.",
        "Stable ids make re-ingestion idempotent.",
      ],
    },
    {
      id: "hybrid",
      kicker: "Lesson 02.3",
      title: "Hybrid retrieval and",
      em: "reranking",
      summary:
        "Blend dense embeddings with sparse BM25, retrieve wide, then let a cross-encoder narrow to the handful the model actually reads.",
      body: [
        "Dense embeddings capture meaning and miss exact strings: product codes, error messages, rare names. BM25 captures exact terms and misses paraphrase. Fuse both with reciprocal rank fusion or a weighted blend; the fused candidate list is consistently better than either alone.",
        "Then rerank. Retrieve wide — top 50 to 100 candidates — and pass them to a cross-encoder that reads the query and each passage together. The reranker is slower per item but only sees a short list, and it narrows to the 5 to 8 passages the model actually reads. The checklist calls this the RERANK rule, and it is where most of the measurable gain lives.",
      ],
      flow: "rag-pipeline",
      chart: "recall-curve",
      table: {
        head: ["Stage", "What it does", "Typical setting", "Failure if skipped"],
        rows: [
          ["Query rewrite", "Expand acronyms, split multi-hop", "Optional, measured", "Misses synonyms and follow-ups"],
          ["Dense search", "Semantic similarity", "top 50", "Misses exact ids and rare terms"],
          ["Sparse BM25", "Lexical match", "top 50", "Misses paraphrase"],
          ["Fusion", "RRF or weighted blend", "top 50-100", "One retriever's blind spots dominate"],
          ["Rerank", "Cross-encoder query+passage", "top 5-8", "Model reads irrelevant chunks"],
          ["Filter", "Metadata, access scope, freshness", "pre-search", "Leaks or stale answers"],
        ],
        caption: "The retrieval stack. Tune chunking first, then fusion, then rerank; measure after each change.",
      },
      callout: {
        label: "Retrieve wide, read narrow",
        text: "The single most common RAG mistake is feeding the top 3 dense hits straight to the model. Retrieve 50, rerank to 5. You get better answers and often a shorter prompt.",
        tone: "sky",
      },
      check: [
        "I run both dense and lexical retrieval and fuse the results.",
        "I retrieve 50-100 candidates and rerank to 5-8 before generation.",
      ],
      takeaways: [
        "Hybrid search covers the blind spots of dense and sparse retrieval.",
        "Reranking is where most of the measurable retrieval gain lives.",
      ],
    },
    {
      id: "measure",
      kicker: "Lesson 02.4",
      title: "Prove it works: recall@k and",
      em: "MRR",
      summary:
        "Measure retrieval quality on a labelled set before a single generation prompt is tuned. Bad retrieval cannot be fixed downstream.",
      body: [
        "You need a labelled set: real questions paired with the chunk ids that actually answer them. Fifty to a couple hundred is enough to start. Labeling takes an afternoon and is the highest-leverage work in the whole RAG project, because without it every change is a guess.",
        "Then compute two numbers. Recall@k is the share of questions where at least one correct chunk appears in the top k. MRR (mean reciprocal rank) rewards putting the right chunk first. Measure at the k the model actually sees — after reranking — and log which questions fail. The failing list is your roadmap.",
      ],
      code: {
        caption: "Recall@k and MRR on a labelled set",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from dataclasses import dataclass

@dataclass
class EvalCase:
    question: str
    relevant_ids: set[str]   # chunk ids that answer the question

def recall_at_k(cases: list[EvalCase], retrieve, k: int) -> float:
    hits = 0
    for c in cases:
        got = {chunk.id for chunk in retrieve(c.question, k=k)}
        if got & c.relevant_ids:
            hits += 1
    return hits / len(cases)

def mrr(cases: list[EvalCase], retrieve, k: int = 10) -> float:
    total = 0.0
    for c in cases:
        for rank, chunk in enumerate(retrieve(c.question, k=k), start=1):
            if chunk.id in c.relevant_ids:
                total += 1 / rank
                break
    return total / len(cases)

def report(cases, retrieve):
    return {
        "recall@5": recall_at_k(cases, retrieve, 5),
        "recall@10": recall_at_k(cases, retrieve, 10),
        "mrr@10": mrr(cases, retrieve, 10),
    }`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `type EvalCase = { question: string; relevantIds: Set<string> };
type Retrieved = { id: string };

export function recallAtK(cases: EvalCase[], retrieve: (q: string, k: number) => Retrieved[], k: number) {
  let hits = 0;
  for (const c of cases) {
    const got = new Set(retrieve(c.question, k).map((x) => x.id));
    if ([...c.relevantIds].some((id) => got.has(id))) hits++;
  }
  return hits / cases.length;
}

export function mrr(cases: EvalCase[], retrieve: (q: string, k: number) => Retrieved[], k = 10) {
  let total = 0;
  for (const c of cases) {
    const results = retrieve(c.question, k);
    const idx = results.findIndex((r) => c.relevantIds.has(r.id));
    if (idx >= 0) total += 1 / (idx + 1);
  }
  return total / cases.length;
}`,
          },
        ],
      },
      callout: {
        label: "The gate for Stage 02",
        text: "Write the recall@5 and MRR numbers into the pull request before you touch the generation prompt. If retrieval is not good, a better prompt only helps the model sound confident about the wrong passage.",
        tone: "flame",
      },
      check: [
        "I have a labelled set of questions with correct chunk ids.",
        "I can quote recall@5 and MRR for my current retriever.",
      ],
      takeaways: [
        "Label real questions with correct chunk ids; it is the highest-leverage RAG work.",
        "Measure recall@k after reranking, at the k the model sees.",
      ],
    },
    {
      id: "grounded",
      kicker: "Lesson 02.5",
      title: "Grounded generation: cite or",
      em: "refuse",
      summary:
        "The generation prompt gets context in a data channel, must cite chunk ids, and must refuse when the answer is not present.",
      body: [
        "Once retrieval is measured, the generation prompt has a narrow job: answer only from the supplied context, cite the chunk ids it used, and refuse when the context does not contain the answer. The refusal path is a feature, not an error. A confident answer invented from nothing is the most expensive failure in the system.",
        "Validate the citations in code. Every cited id must exist in the retrieved set, and every factual sentence should map to a citation. If the model cites a chunk it was not given, or gives no citations at all, that is a contract violation you can catch deterministically and send through the same repair path as a schema error.",
      ],
      code: {
        caption: "Grounded answer with a code-checked citation contract",
        tabs: [
          {
            label: "Python",
            lang: "python",
            code: `from pydantic import BaseModel, Field

class Answer(BaseModel):
    answer: str
    citations: list[str] = Field(default_factory=list)
    confidence: float = Field(ge=0, le=1)

REFUSAL = Answer(
    answer="I could not find this in the available documentation.",
    citations=[],
    confidence=0.0,
)

def verify_citations(ans: Answer, allowed_ids: set[str]) -> Answer:
    if not ans.citations and ans.confidence > 0.3:
        # Claim with no support: treat as a contract violation.
        raise CitationContractError("answer without citations")
    unknown = set(ans.citations) - allowed_ids
    if unknown:
        raise CitationContractError(f"cited unknown chunks: {unknown}")
    return ans

def generate_grounded(call_model, question: str, chunks) -> Answer:
    context = "\\n\\n".join(f"[{c.id}] ({c.source} · {c.section})\\n{c.text}" for c in chunks)
    allowed = {c.id for c in chunks}
    raw = call_model(question, context)
    try:
        return verify_citations(Answer.model_validate_json(raw), allowed)
    except (ValidationError, CitationContractError):
        return REFUSAL`,
          },
          {
            label: "TypeScript",
            lang: "typescript",
            code: `import { z } from "zod";

const Answer = z.object({
  answer: z.string(),
  citations: z.array(z.string()).default([]),
  confidence: z.number().min(0).max(1),
});
type Answer = z.infer<typeof Answer>;

export const REFUSAL: Answer = {
  answer: "I could not find this in the available documentation.",
  citations: [],
  confidence: 0,
};

export function verifyCitations(ans: Answer, allowedIds: Set<string>): Answer {
  if (ans.citations.length === 0 && ans.confidence > 0.3) {
    throw new Error("answer without citations");
  }
  const unknown = ans.citations.filter((id) => !allowedIds.has(id));
  if (unknown.length) throw new Error(\`cited unknown chunks: \${unknown.join(", ")}\`);
  return ans;
}`,
          },
        ],
      },
      callout: {
        label: "Cite or refuse is a schema, not a vibe",
        text: "If the answer object requires citations and the checker rejects unknown ids, grounding becomes testable. You can count refusal rate and citation accuracy as eval metrics.",
        tone: "emerald",
      },
      check: [
        "My generation prompt receives context in a data channel and must cite chunk ids.",
        "My code verifies every citation id against the retrieved set.",
      ],
      takeaways: [
        "Grounded generation is a contract: cite, or refuse.",
        "Validate citations in code so grounding is measurable.",
      ],
    },
    {
      id: "freshness",
      kicker: "Lesson 02.6",
      title: "Freshness, access, and",
      em: "re-ingestion",
      summary:
        "An index is a cache of the truth. Decide how it updates, who can see what, and how you know it is stale.",
      body: [
        "Documents change. An index that is rebuilt by hand goes stale silently, and a stale index answers yesterday's question with today's confidence. Decide the update path: incremental upserts keyed by chunk id, deletion when a source document disappears, and a visible 'indexed at' timestamp in the answer metadata.",
        "Access control happens before retrieval, not in the prompt. Store an access scope on each chunk and filter candidates by the caller's permissions before the search, so an unauthorised document is never a candidate the model could quote. This is the retrieval version of the untrusted-input boundary.",
      ],
      table: {
        head: ["Concern", "Decision", "How you verify it"],
        rows: [
          ["Update path", "Incremental upsert by chunk id", "Re-ingest unchanged doc = zero writes"],
          ["Deletion", "Tombstone or hard delete by doc id", "Deleted doc never appears in results"],
          ["Staleness", "Indexed-at timestamp on every chunk", "Alert if index lags source by more than N hours"],
          ["Access", "Scope filter before search", "Test query as unauthorised user returns nothing"],
          ["Embedding model", "Pinned version stored with the index", "Changing embedder triggers a full rebuild"],
        ],
        caption: "Operational questions the retrieval gate should be able to answer.",
      },
      callout: {
        label: "Pin the embedder too",
        text: "Changing the embedding model invalidates every vector in the index. Store the model version alongside the vectors and treat an embedder upgrade as a full re-index, evaluated like any other change.",
        tone: "amber",
      },
      check: [
        "Re-ingesting an unchanged document performs no writes.",
        "Access scope is applied before retrieval, not in the prompt.",
      ],
      takeaways: [
        "Treat the index as a cache with an explicit freshness and update policy.",
        "Filter by access before search; pin the embedding model with the index.",
      ],
    },
  ],
  lab: {
    title: "Lab 02 · Build and measure a retriever",
    brief:
      "Build a hybrid retriever with a reranker over a small real corpus, label 40 questions, and report recall@5, recall@10, and MRR before you write a single generation prompt.",
    steps: [
      {
        title: "Collect a real corpus",
        text: "Pick 20-50 documents you actually know: product docs, internal runbooks, a public handbook. Parse them to markdown with structure intact.",
      },
      {
        title: "Chunk with metadata",
        text: "Implement heading-aware chunking with light overlap. Every chunk gets a stable id, source, section, and date. Verify re-ingestion is idempotent.",
      },
      {
        title: "Index hybrid",
        text: "Embed chunks with a pinned model, index dense vectors and BM25 in the same store, and fuse results with reciprocal rank fusion.",
      },
      {
        title: "Add a reranker",
        text: "Retrieve top 50, rerank with a cross-encoder, and pass the top 5 to generation. Keep the candidate list configurable so you can compare.",
      },
      {
        title: "Label and measure",
        text: "Write 40 real questions and the chunk ids that answer them. Compute recall@5, recall@10, and MRR for dense-only, BM25-only, and hybrid+rerank. Put the table in your README.",
      },
      {
        title: "Add cite-or-refuse generation",
        text: "Generate answers that must cite chunk ids, verify citations in code, and measure the refusal rate on questions with no answer in the corpus.",
      },
    ],
  },
};
