"use client";

import { useMemo, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

type TokenType = "plain" | "com" | "str" | "kw" | "num" | "fn" | "type" | "punc";

interface Token {
  t: TokenType;
  v: string;
}

const KEYWORDS = new Set([
  "def", "return", "if", "else", "elif", "for", "while", "in", "not", "and", "or", "None", "True", "False",
  "import", "from", "as", "class", "try", "except", "finally", "raise", "with", "lambda", "pass", "break",
  "continue", "yield", "async", "await", "global", "nonlocal", "is", "del", "assert",
  "const", "let", "var", "function", "export", "default", "type", "interface", "enum", "new", "throw",
  "typeof", "instanceof", "void", "null", "undefined", "true", "false", "extends", "implements", "public",
  "private", "readonly", "static", "this", "switch", "case", "do", "catch", "of",
]);

const KW_TYPES = new Set(["string", "number", "boolean", "any", "unknown", "never", "object", "list", "dict", "float", "int", "bool", "str"]);

function tokenize(code: string, lang: string): Token[][] {
  const lines = code.split("\n");
  return lines.map((line) => {
    const out: Token[] = [];
    let i = 0;
    const isPy = lang === "python";
    const isBash = lang === "bash" || lang === "shell";
    const isYaml = lang === "yaml";
    const isJson = lang === "json";
    const isDiff = lang === "diff";
    const hashComment = isPy || isBash || isYaml;
    let atLineStart = true;

    if (isDiff) {
      if (line.startsWith("+")) return [{ t: "str", v: line }];
      if (line.startsWith("-")) return [{ t: "com", v: line }];
      if (line.startsWith("#")) return [{ t: "com", v: line }];
    }

    while (i < line.length) {
      const ch = line[i];

      if (hashComment && ch === "#" && atLineStart) {
        out.push({ t: "com", v: line.slice(i) });
        break;
      }
      if (!hashComment && !isBash && ch === "/" && line[i + 1] === "/") {
        out.push({ t: "com", v: line.slice(i) });
        break;
      }
      if (ch === " " || ch === "\t") {
        let j = i;
        while (j < line.length && (line[j] === " " || line[j] === "\t")) j++;
        out.push({ t: "plain", v: line.slice(i, j) });
        i = j;
        atLineStart = false;
        continue;
      }
      if (ch === "#" && hashComment) {
        out.push({ t: "com", v: line.slice(i) });
        break;
      }
      if (ch === '"' || ch === "'" || (ch === "`" && !isPy)) {
        const q = ch;
        let j = i + 1;
        while (j < line.length) {
          if (line[j] === "\\") {
            j += 2;
            continue;
          }
          if (line[j] === q) {
            j++;
            break;
          }
          j++;
        }
        out.push({ t: "str", v: line.slice(i, j) });
        i = j;
        atLineStart = false;
        continue;
      }
      if (/[0-9]/.test(ch)) {
        let j = i;
        while (j < line.length && /[0-9._xXa-fA-F]/.test(line[j])) j++;
        out.push({ t: "num", v: line.slice(i, j) });
        i = j;
        atLineStart = false;
        continue;
      }
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i;
        while (j < line.length && /[A-Za-z0-9_$]/.test(line[j])) j++;
        const word = line.slice(i, j);
        let type: TokenType = "plain";
        if (KEYWORDS.has(word)) type = "kw";
        else if (KW_TYPES.has(word)) type = "type";
        else if (line[j] === "(") type = "fn";
        else if (/^[A-Z]/.test(word) && word.length > 1) type = "type";
        out.push({ t: type, v: word });
        i = j;
        atLineStart = false;
        continue;
      }
      if (/[{}()[\].,;:<>+\-*/%=!&|?@]/.test(ch)) {
        out.push({ t: "punc", v: ch });
        i++;
        atLineStart = false;
        continue;
      }
      out.push({ t: "plain", v: ch });
      i++;
      atLineStart = false;
    }
    return out;
  });
}

const classFor: Record<TokenType, string> = {
  plain: "",
  com: "tok-com",
  str: "tok-str",
  kw: "tok-kw",
  num: "tok-num",
  fn: "tok-fn",
  type: "tok-type",
  punc: "tok-punc",
};

function CodePane({ code, lang }: { code: string; lang: string }) {
  const lines = useMemo(() => tokenize(code, lang), [code, lang]);
  return (
    <pre className="code-scroll m-0 bg-codebg px-4 py-4 font-mono text-[12.5px] leading-[1.65] text-codeink">
      <code>
        {lines.map((tokens, li) => (
          <span key={li} className="block min-h-[1.65em] whitespace-pre">
            <span className="mr-4 inline-block w-6 select-none text-right text-[11px] text-codeink/30">{li + 1}</span>
            {tokens.map((t, ti) =>
              t.t === "plain" ? (
                <span key={ti}>{t.v}</span>
              ) : (
                <span key={ti} className={classFor[t.t]}>
                  {t.v}
                </span>
              ),
            )}
          </span>
        ))}
      </code>
    </pre>
  );
}

export function CodeTabs({
  tabs,
  caption,
}: {
  tabs: { label: string; lang: string; code: string }[];
  caption?: string;
}) {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const current = tabs[Math.min(active, tabs.length - 1)];

  async function copy() {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  }

  return (
    <figure className="overflow-hidden rounded-2xl border border-line bg-codebg shadow-card">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 bg-[#201c16] px-3 py-2">
        <div className="tab-scroll flex items-center gap-1">
          {tabs.map((t, i) => (
            <button
              key={t.label}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-md px-2.5 py-1 font-mono text-[11px] transition-colors ${
                i === active ? "bg-white/10 text-[#f6efe2]" : "text-[#a8a29e] hover:text-[#f6efe2]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.14em] text-[#8d8477] sm:inline">
            {current.lang}
          </span>
          <button
            type="button"
            onClick={copy}
            className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 font-mono text-[10.5px] text-[#c2b6a4] transition-colors hover:border-white/30 hover:text-[#f6efe2]"
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
      </div>
      <CodePane code={current.code} lang={current.lang} />
      {caption && (
        <figcaption className="border-t border-white/10 bg-[#1b1712] px-4 py-2.5 text-[12px] text-[#b7ab99]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
