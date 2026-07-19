import { createFileRoute } from "@tanstack/react-router";
import { Rocket, Sparkles, ShieldCheck, Palette } from "lucide-react";
import { H1, H2, Lead, P } from "@/components/docs/DocsLayout";

export const Route = createFileRoute("/")({
  component: Introduction,
});

const FEATURES = [
  { icon: Rocket, emoji: "🚀", title: "Zero Runtime Overhead", body: "The documentation generation happens entirely at build-time. Your production Hono application isn't bloated with reflection or metadata-generation logic." },
  { icon: Sparkles, emoji: "🧘", title: "Single Source of Truth", body: "Your actual Hono routes, Zod schemas, and JSDoc comments are the only source of truth. No need to wrap your routes in describeRoute() objects." },
  { icon: ShieldCheck, emoji: "🛡️", title: "Type-Safe Responses", body: "The lightweight typed() helper guarantees that your route handlers actually return the data shape declared in your Zod schemas." },
  { icon: Palette, emoji: "🎨", title: "Built-in Swagger UI", body: "Effortlessly serve the beautiful Swagger UI directly from your Hono app using our zero-dependency middleware." },
];

function Introduction() {
  return (
    <>
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        v1.0 — Stable
      </div>
      <H1>@mmtq/hono-swagger</H1>
      <Lead>
        A zero-runtime-overhead, statically analyzed OpenAPI 3 generator for Hono and Zod. Stop manually maintaining
        duplicate OpenAPI metadata! <code>@mmtq/hono-swagger</code> is a CLI tool that parses your TypeScript AST at
        build-time to automatically generate a complete OpenAPI 3.x specification and Swagger UI from your existing
        Hono routes and Zod schemas.
      </Lead>

      <H2>Key Features</H2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="group relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-white/[0.03] to-transparent p-5 transition hover:border-[color-mix(in_oklab,var(--accent-blue)_50%,transparent)] hover:shadow-[0_0_40px_-10px_color-mix(in_oklab,var(--accent-blue)_60%,transparent)]"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[color-mix(in_oklab,var(--accent-purple)_25%,transparent)] opacity-0 blur-2xl transition group-hover:opacity-100" />
            <div className="mb-3 flex items-center gap-2">
              <span className="text-2xl">{f.emoji}</span>
              <f.icon className="h-4 w-4 text-[#60a5fa]" />
            </div>
            <h3 className="mb-1.5 font-semibold text-white">{f.title}</h3>
            <p className="text-sm leading-relaxed text-zinc-400">{f.body}</p>
          </div>
        ))}
      </div>

      <P>
        Ready to dive in? Head over to the{" "}
        <a href="/configuration" className="text-[#60a5fa] underline decoration-dotted underline-offset-4 hover:text-[#93c5fd]">
          installation guide
        </a>{" "}
        to get started in under a minute.
      </P>
    </>
  );
}
