import { Info } from "lucide-react";
import type { ReactNode } from "react";

export function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="my-6 flex gap-3 rounded-xl border border-[color-mix(in_oklab,var(--accent-blue)_40%,transparent)] bg-[color-mix(in_oklab,var(--accent-blue)_10%,transparent)] p-4">
      <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#60a5fa]" />
      <div className="text-sm text-zinc-300 [&_strong]:text-white">{children}</div>
    </div>
  );
}
