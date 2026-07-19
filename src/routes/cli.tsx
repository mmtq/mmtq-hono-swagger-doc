import { createFileRoute } from "@tanstack/react-router";
import { H1, P } from "@/components/docs/DocsLayout";
import { Terminal } from "lucide-react";

export const Route = createFileRoute("/cli")({
  head: () => ({ meta: [{ title: "CLI Reference — @mmtq/hono-swagger" }, { name: "description", content: "All CLI commands available in @mmtq/hono-swagger." }] }),
  component: Cli,
});

const COMMANDS = [
  { cmd: "npx hono-swagger generate", desc: "Scans your codebase and outputs the OpenAPI spec according to your config." },
  { cmd: "npx hono-swagger watch", desc: "Runs in the background, watching your TypeScript files for changes and automatically regenerating the docs. Perfect for local development!" },
  { cmd: "npx hono-swagger validate", desc: "Checks your generated OpenAPI spec against the official OpenAPI 3 schema to ensure it is perfectly valid." },
  { cmd: "npx hono-swagger serve --port 8080", desc: "Spins up a lightweight static HTTP server specifically for hosting the generated Swagger UI (useful if you don't want to serve it directly through your Hono app)." },
  { cmd: "npx hono-swagger clean", desc: "Deletes the generated output directory to ensure a fresh build." },
];

function Cli() {
  return (
    <>
      <H1>CLI Reference</H1>
      <P><code>@mmtq/hono-swagger</code> comes with several handy CLI commands:</P>

      <div className="mt-6 flex flex-col gap-3">
        {COMMANDS.map((c) => (
          <div
            key={c.cmd}
            className="group flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-[color-mix(in_oklab,var(--accent-purple)_50%,transparent)] hover:shadow-[0_0_30px_-10px_color-mix(in_oklab,var(--accent-purple)_60%,transparent)] sm:flex-row sm:items-start sm:gap-5"
          >
            <div className="flex shrink-0 items-center gap-2">
              <Terminal className="h-4 w-4 text-[#a78bfa]" />
              <code className="whitespace-nowrap rounded-md border border-white/10 bg-[#0a0a0a] px-2.5 py-1 font-mono text-xs text-[#93c5fd] sm:text-sm">
                {c.cmd}
              </code>
            </div>
            <p className="text-sm leading-relaxed text-zinc-400">{c.desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}
