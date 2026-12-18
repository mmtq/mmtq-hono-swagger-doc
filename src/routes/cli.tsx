import { createFileRoute } from "@tanstack/react-router";
import { Terminal } from "lucide-react";
import { H1, H2, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";

export const Route = createFileRoute("/cli")({
  head: () => ({
    meta: [
      { title: "CLI & API — hono-swagger" },
      {
        name: "description",
        content: "CLI commands and the programmatic API of hono-swagger.",
      },
    ],
  }),
  component: Cli,
});

const COMMANDS = [
  {
    cmd: "hono-swagger generate",
    flags: "--strict  --verbose",
    desc: "Scans your code and writes the spec, YAML and Swagger UI page to outputDir. Lists unresolved routes and warnings. --strict exits with an error on warnings or when unresolved routes exceed unresolvedThreshold.",
  },
  {
    cmd: "hono-swagger watch",
    flags: "--verbose",
    desc: "Generates, then regenerates on every change. It follows your imports as they change, and while a file has a syntax error it keeps the previous docs instead of writing half-parsed routes.",
  },
  {
    cmd: "hono-swagger validate",
    flags: "--ci  --verbose",
    desc: "Scans without writing files. Reports unresolved routes, unsupported schemas, undefined security schemes, undeclared path parameters and broken $refs. --ci exits with an error when unresolved routes exceed unresolvedThreshold.",
  },
  {
    cmd: "hono-swagger serve",
    flags: "-p, --port 8080  --host 127.0.0.1",
    desc: "Serves the generated outputDir locally. Binds to localhost by default; use --host 0.0.0.0 to expose it on your network.",
  },
  {
    cmd: "hono-swagger auth-schema <url>",
    flags: '-o, --out auth.openapi.json  -H, --header "Name: value"  --timeout 10000',
    desc: "Downloads an OpenAPI document from a running server, such as better-auth's /api/auth/open-api/generate-schema, and saves it so you can list it in swaggerUi.specs. Alias: fetch-schema.",
  },
  {
    cmd: "hono-swagger clean",
    flags: "",
    desc: "Deletes outputDir. Refuses to delete a folder that contains your project.",
  },
];

function Cli() {
  return (
    <>
      <H1>CLI &amp; API</H1>
      <Lead>
        Run with <code>npx hono-swagger &lt;command&gt;</code>. Every command accepts{" "}
        <code>-c, --config &lt;path&gt;</code>.
      </Lead>

      <H2>Commands</H2>
      <div className="mt-6 flex flex-col gap-3">
        {COMMANDS.map((c) => (
          <div
            key={c.cmd}
            className="group flex flex-col gap-2 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition hover:border-[color-mix(in_oklab,var(--accent-purple)_50%,transparent)] hover:shadow-[0_0_30px_-10px_color-mix(in_oklab,var(--accent-purple)_60%,transparent)]"
          >
            <div className="flex flex-wrap items-center gap-2">
              <Terminal className="h-4 w-4 text-[#a78bfa]" />
              <code className="whitespace-nowrap rounded-md border border-white/10 bg-[#0a0a0a] px-2.5 py-1 font-mono text-xs text-[#93c5fd] sm:text-sm">
                {c.cmd}
              </code>
              {c.flags && <span className="font-mono text-xs text-zinc-500">{c.flags}</span>}
            </div>
            <p className="text-sm leading-relaxed text-zinc-400">{c.desc}</p>
          </div>
        ))}
      </div>

      <H2>Local Development</H2>
      <P>
        Run <code>watch</code> next to your dev server; every save updates the docs:
      </P>
      <CodeBlock
        lang="json"
        code={`{
  "scripts": {
    "dev": "concurrently \\"tsx watch src/index.ts\\" \\"hono-swagger watch\\""
  }
}`}
      />

      <P>
        If a save leaves a route that used to resolve unresolvable (a router file caught half-way,
        for example), <code>watch</code> keeps the previous docs and prints what could not be
        resolved, instead of publishing a spec without that route.
      </P>

      <H2>Continuous Integration</H2>
      <P>Fail the build when a route can't be documented or the spec has problems:</P>
      <CodeBlock lang="bash" code={`npx hono-swagger validate --ci`} />
      <Callout>
        <code>unresolvedThreshold</code> (default <code>0</code>) is the percentage of unresolved
        routes that is still accepted. Use <code>generate --strict</code> to generate and check in
        one step.
      </Callout>

      <H2>Programmatic API</H2>
      <P>Generate the document from a script, a test or a build tool:</P>
      <CodeBlock
        code={`import { generate } from 'hono-swagger';

// Uses openapi.config.* from the current directory
const { document, diagnostics, files } = await generate();

// Without writing files, with an inline config
const result = await generate({
  write: false,
  config: { info: { title: 'Acme API', version: '1.0.0' }, entry: 'src/index.ts' },
});
console.log(Object.keys(result.document.paths));`}
      />
      <P>
        <code>generate()</code> accepts <code>cwd</code>, <code>configPath</code>,{" "}
        <code>config</code> and <code>write</code>. It returns the OpenAPI <code>document</code>,
        the written <code>files</code>, <code>diagnostics</code> (warnings and notes) and the raw{" "}
        <code>scan</code> result with resolved and unresolved routes.
      </P>
    </>
  );
}
