import { useState } from "react";
import { Check, Copy } from "lucide-react";

type Token = { text: string; className?: string };

const KEYWORDS = new Set([
  "import", "from", "export", "default", "const", "let", "var", "return",
  "function", "async", "await", "if", "else", "new", "class", "extends",
  "typeof", "as", "in", "of", "true", "false", "null", "undefined",
]);

function highlight(code: string, lang: string): Token[] {
  if (lang === "bash") {
    const parts: Token[] = [];
    code.split(/(\s+)/).forEach((p, i) => {
      if (/^\s+$/.test(p)) parts.push({ text: p });
      else if (i === 0) parts.push({ text: p, className: "text-[#f472b6]" });
      else if (p.startsWith("@") || p.startsWith("-"))
        parts.push({ text: p, className: "text-[#a78bfa]" });
      else parts.push({ text: p, className: "text-zinc-300" });
    });
    return parts;
  }
  // typescript-ish tokenizer
  const regex = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b\d+\b|\b[A-Za-z_$][\w$]*\b|[{}()[\];,.:]|=>|[+\-*/=<>!&|?]+|\s+)/g;
  const tokens: Token[] = [];
  let m: RegExpExecArray | null;
  let last = 0;
  while ((m = regex.exec(code)) !== null) {
    if (m.index > last) tokens.push({ text: code.slice(last, m.index) });
    const t = m[0];
    if (/^\s+$/.test(t)) tokens.push({ text: t });
    else if (t.startsWith("//") || t.startsWith("/*"))
      tokens.push({ text: t, className: "text-zinc-500 italic" });
    else if (t.startsWith("'") || t.startsWith('"') || t.startsWith("`"))
      tokens.push({ text: t, className: "text-[#a5d6a7]" });
    else if (/^\d+$/.test(t)) tokens.push({ text: t, className: "text-[#fbbf24]" });
    else if (KEYWORDS.has(t)) tokens.push({ text: t, className: "text-[#c084fc] font-medium" });
    else if (/^[A-Z]/.test(t)) tokens.push({ text: t, className: "text-[#7dd3fc]" });
    else if (t === "=>" || /^[+\-*/=<>!&|?]+$/.test(t))
      tokens.push({ text: t, className: "text-[#f472b6]" });
    else if (/^[{}()[\];,.:]$/.test(t))
      tokens.push({ text: t, className: "text-zinc-500" });
    else tokens.push({ text: t, className: "text-zinc-200" });
    last = m.index + t.length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}

export function CodeBlock({ code, lang = "typescript" }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const tokens = highlight(code.trimEnd(), lang);

  const onCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="group relative my-6 overflow-hidden rounded-xl border border-code-border bg-code-bg">
      <div className="flex items-center justify-between border-b border-code-border px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-500/70" />
          <span className="ml-3 text-xs uppercase tracking-wider text-zinc-500">{lang}</span>
        </div>
        <button
          onClick={onCopy}
          className="flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300 opacity-0 transition hover:border-[color-mix(in_oklab,var(--accent-blue)_50%,transparent)] hover:text-white group-hover:opacity-100"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 text-sm leading-relaxed">
        <code className="font-mono">
          {tokens.map((t, i) => (
            <span key={i} className={t.className}>{t.text}</span>
          ))}
        </code>
      </pre>
    </div>
  );
}
