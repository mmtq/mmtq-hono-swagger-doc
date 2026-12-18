import { createFileRoute } from "@tanstack/react-router";
import { Rocket, Sparkles, FolderTree, ShieldCheck, Database, Palette } from "lucide-react";
import { H1, H2, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocLink, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/")({
  component: Introduction,
});

const FEATURES = [
  {
    icon: Rocket,
    title: "Zero runtime overhead",
    body: "Docs are generated at build time by reading your source code. The generator never runs inside your app: no wrappers, no reflection, nothing in the request path.",
  },
  {
    icon: Sparkles,
    title: "Your code is the documentation",
    body: "Routes, Zod validators, response types and errors are read from the code you already write. No describeRoute() objects to keep in sync.",
  },
  {
    icon: FolderTree,
    title: "Fits your architecture",
    body: "Starts at your entry file and follows imports like the runtime does: modules, route registries, controllers, services and path aliases all work.",
  },
  {
    icon: ShieldCheck,
    title: "Any authentication",
    body: "Bearer tokens, JWT, API keys, cookies and better-auth sessions, with better-auth's own endpoints in a second Swagger UI definition. Hono's built-in auth middleware is detected automatically.",
  },
  {
    icon: Database,
    title: "Real response types",
    body: "Response bodies come from TypeScript types: helpers like ok(c, data), generic envelopes, drizzle rows, class instances and errors handled by onError.",
  },
  {
    icon: Palette,
    title: "Built-in Swagger UI",
    body: "Serve Swagger UI and the OpenAPI document from your Hono app, or use the static page next to the spec. Both are off in production by default, like Spring Boot's two switches.",
  },
];

function Introduction() {
  return (
    <>
      <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-400">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-400 shadow-[0_0_8px_#fbbf24]" />
        v1.0.0-rc.3
      </div>
      <H1>@mmtq/hono-swagger</H1>
      <Lead>
        Build-time OpenAPI 3 generator for Hono and Zod. It reads your TypeScript source, finds
        every route your server serves, and writes an OpenAPI document and a Swagger UI page. You
        don't describe your routes a second time.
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
              <f.icon className="h-4 w-4 text-[#60a5fa]" />
            </div>
            <h3 className="mb-1.5 font-semibold text-white">{f.title}</h3>
            <p className="text-sm leading-relaxed text-zinc-400">{f.body}</p>
          </div>
        ))}
      </div>

      <H2>What It Reads</H2>
      <P>A normal Hono route like this one becomes a complete operation, with no annotations:</P>
      <CodeBlock
        code={`app.post('/users', requireAuth, zValidator('json', CreateUser), async (c) => {
  const user = await userService.create(c.req.valid('json')); // may throw ConflictError
  return created(c, user);
});`}
      />
      <UL>
        <li>
          <strong>Path and method</strong>, including prefixes from <code>app.route()</code> and{" "}
          <code>basePath()</code>.
        </li>
        <li>
          <strong>Request body</strong> from the <code>CreateUser</code> Zod schema.
        </li>
        <li>
          <strong>201 response</strong> with the body type of your <code>created()</code> helper,
          generics filled in.
        </li>
        <li>
          <strong>409 response</strong> from the <code>ConflictError</code> thrown in the service,
          with the body your <code>onError</code> handler returns.
        </li>
        <li>
          <strong>Security and a 401 response</strong> from the <code>requireAuth</code> middleware.
        </li>
        <li>
          <strong>400 response</strong> for validation errors.
        </li>
      </UL>

      <H2>How It Works</H2>
      <P>
        The CLI loads your project with the TypeScript compiler and starts at your entry file, the
        one that serves your app. It follows imports to every router you mount, reads handlers,
        validators and middleware, and uses TypeScript's types for response bodies. Anything it
        can't work out statically, such as a route path built at runtime, is reported instead of
        guessed.
      </P>
      <P>
        Works with Hono 4 and 5, Zod 3 and 4, and any runtime: Node, Bun, Deno, Cloudflare Workers,
        Lambda.
      </P>

      <P>
        Ready? The <DocLink to="/configuration">getting started guide</DocLink> takes about a
        minute.
      </P>
    </>
  );
}
