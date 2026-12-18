import type { ReactNode } from "react";

export function UL({ children }: { children: ReactNode }) {
  return (
    <ul className="my-4 flex list-disc flex-col gap-2 pl-6 marker:text-zinc-600 [&_strong]:text-white">
      {children}
    </ul>
  );
}

export function OL({ children }: { children: ReactNode }) {
  return (
    <ol className="my-4 flex list-decimal flex-col gap-2 pl-6 marker:text-zinc-500 [&_strong]:text-white">
      {children}
    </ol>
  );
}

export function DocTable({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-sm">
        <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-zinc-500">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-white/5">
          {rows.map((row, i) => (
            <tr key={i} className="transition hover:bg-white/[0.02]">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={`px-4 py-3 align-top ${j === 0 ? "whitespace-nowrap" : "text-zinc-400"}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DocLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <a
      href={to}
      className="text-[#60a5fa] underline decoration-dotted underline-offset-4 hover:text-[#93c5fd]"
    >
      {children}
    </a>
  );
}
