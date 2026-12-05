"use client";
import { Fragment, useState, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Small, dependency-free Markdown renderer for chat answers: headings, paragraphs, bold/italic,
 * inline code, links, bullet/numbered lists, quotes, tables, rules and fenced code blocks with a
 * copy button. Text is rendered as React nodes (never as HTML), so model output cannot inject markup.
 */
export function Markdown({ text, className }: { text: string; className?: string }) {
  return <div className={className}>{blocks(text)}</div>;
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-2xl border border-[#e4e7f1] bg-[#0f1424] text-[#e6e9f5] dark:border-white/10">
      <div className="flex items-center justify-between bg-white/5 px-3.5 py-1.5 text-[11.5px] text-white/60">
        <span>{lang || "code"}</span>
        <button type="button" onClick={() => { void navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1400); }} className="flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-white/10 hover:text-white">
          {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 text-[13px] leading-relaxed"><code>{code}</code></pre>
    </div>
  );
}

function inline(text: string, keyBase = ""): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`]+`)|(\*\*[^*]+\*\*)|(__[^_]+__)|(\*[^*\s][^*]*\*)|(_[^_\s][^_]*_)|(\[[^\]]+\]\((https?:\/\/[^)\s]+)\))|(https?:\/\/[^\s)]+)/g;
  let last = 0, m: RegExpExecArray | null, i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0], k = `${keyBase}-${i++}`;
    if (m[1]) out.push(<code key={k} className="rounded-md bg-[#eef1f8] px-1.5 py-0.5 text-[0.9em] text-[#3d4b78] dark:bg-white/10 dark:text-white">{t.slice(1, -1)}</code>);
    else if (m[2] || m[3]) out.push(<strong key={k} className="font-semibold">{inline(t.slice(2, -2), k)}</strong>);
    else if (m[4] || m[5]) out.push(<em key={k}>{inline(t.slice(1, -1), k)}</em>);
    else if (m[6]) out.push(<a key={k} href={m[7]} target="_blank" rel="noreferrer" className="text-[#4c74d9] underline underline-offset-2">{t.slice(1, t.indexOf("]"))}</a>);
    else out.push(<a key={k} href={t} target="_blank" rel="noreferrer" className="break-all text-[#4c74d9] underline underline-offset-2">{t}</a>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function blocks(src: string): ReactNode[] {
  const lines = src.replace(/\r\n/g, "\n").split("\n");
  const out: ReactNode[] = [];
  let i = 0, key = 0;
  const isList = (l: string) => /^\s*([-*•]|\d+[.)])\s+/.test(l);
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    // fenced code
    const fence = /^\s*```(\w*)/.exec(line);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);
      i++;
      out.push(<CodeBlock key={key++} lang={fence[1]} code={body.join("\n")} />);
      continue;
    }
    // heading
    const h = /^(#{1,4})\s+(.*)$/.exec(line);
    if (h) {
      const size = ["text-[19px]", "text-[17px]", "text-[15.5px]", "text-[15px]"][h[1].length - 1];
      out.push(<p key={key++} className={`${size} mb-1.5 mt-3 font-semibold first:mt-0`}>{inline(h[2], `h${key}`)}</p>);
      i++;
      continue;
    }
    // rule
    if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) { out.push(<hr key={key++} className="my-3 border-[#e4e7f1] dark:border-white/10" />); i++; continue; }
    // table
    if (line.includes("|") && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const row = (l: string) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = row(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].includes("|") && lines[i].trim()) rows.push(row(lines[i++]));
      out.push(
        <div key={key++} className="my-3 overflow-x-auto rounded-xl border border-[#e4e7f1] dark:border-white/10">
          <table className="w-full text-left text-[13.5px]">
            <thead className="bg-[#f5f7fc] dark:bg-white/5"><tr>{head.map((c, j) => <th key={j} className="px-3 py-2 font-medium">{inline(c, `th${j}`)}</th>)}</tr></thead>
            <tbody>{rows.map((r, ri) => <tr key={ri} className="border-t border-[#eef0f6] dark:border-white/10">{r.map((c, j) => <td key={j} className="px-3 py-2 align-top">{inline(c, `td${ri}${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }
    // quote
    if (/^\s*>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) body.push(lines[i++].replace(/^\s*>\s?/, ""));
      out.push(<blockquote key={key++} className="my-2 border-l-2 border-[#9fb4ea] pl-3 text-muted">{inline(body.join(" "), `q${key}`)}</blockquote>);
      continue;
    }
    // list
    if (isList(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line);
      const items: string[] = [];
      while (i < lines.length && (isList(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length))) {
        if (isList(lines[i])) items.push(lines[i].replace(/^\s*([-*•]|\d+[.)])\s+/, ""));
        else items[items.length - 1] += " " + lines[i].trim();
        i++;
      }
      const L = ordered ? "ol" : "ul";
      out.push(<L key={key++} className={`my-2 space-y-1 pl-5 ${ordered ? "list-decimal" : "list-disc"} marker:text-[#7d8fc4]`}>{items.map((t, j) => <li key={j} className="pl-1">{inline(t, `li${key}${j}`)}</li>)}</L>);
      continue;
    }
    // paragraph
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,4}\s|\s*```|\s*>)/.test(lines[i]) && !isList(lines[i])) para.push(lines[i++]);
    out.push(<p key={key++} className="my-2 first:mt-0 last:mb-0">{para.map((l, j) => <Fragment key={j}>{j > 0 && <br />}{inline(l, `p${key}${j}`)}</Fragment>)}</p>);
  }
  return out;
}
