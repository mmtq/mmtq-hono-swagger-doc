import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, OL, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/configuration")({
  head: () => ({
    meta: [
      { title: "Getting Started — @mmtq/hono-swagger" },
      {
        name: "description",
        content:
          "Install @mmtq/hono-swagger, add a config file and generate your first OpenAPI document.",
      },
    ],
  }),
  component: GettingStarted,
});

function GettingStarted() {
  return (
    <>
      <H1>Getting Started</H1>
      <Lead>Install the package, add a small config file, and run one command.</Lead>

      <H2>Installation</H2>
      <CodeBlock lang="bash" code={`npm install @mmtq/hono-swagger`} />
      <P>
        The generator itself only runs at build time. Install it as a normal dependency anyway if
        your app imports the runtime helpers (<code>swaggerUI</code>, <code>typed</code> from{" "}
        <code>@mmtq/hono-swagger/helpers</code>), so they are present in production installs. The
        helpers have no dependencies of their own.
      </P>
      <P>Requirements: Node 18+, Hono 4 or 5, and Zod 3 or 4 if you use Zod validators.</P>

      <H2>Create a Config File</H2>
      <P>
        Create <code>openapi.config.ts</code> in the root of your project:
      </P>
      <CodeBlock
        code={`import { defineConfig } from '@mmtq/hono-swagger';

export default defineConfig({
  info: {
    title: 'My API',
    version: '1.0.0',
    description: 'Generated from the source code',
  },
  servers: [{ url: 'http://localhost:3000', description: 'Local' }],
  entry: 'src/index.ts', // optional: detected by convention
  outputDir: 'docs',     // openapi.json, swagger.yaml and index.html go here
});`}
      />
      <Callout>
        The config is loaded with <code>jiti</code>, so <code>.ts</code> works without compiling.
        Also supported: <code>.mts</code>, <code>.cts</code>, <code>.js</code>, <code>.mjs</code>,{" "}
        <code>.cjs</code> and <code>.json</code>. The file may also export an (async) function
        returning the config. All options are listed in the{" "}
        <DocLink to="/reference">configuration reference</DocLink>.
      </Callout>

      <H2>Generate the Docs</H2>
      <CodeBlock lang="bash" code={`npx hono-swagger generate`} />
      <P>
        This writes <code>docs/openapi.json</code>, <code>docs/swagger.yaml</code> and a static{" "}
        <code>docs/index.html</code> Swagger UI page. The output lists anything that couldn't be
        resolved, plus warnings such as an auth scheme that isn't defined.
      </P>
      <P>Add it to your scripts so the spec stays current:</P>
      <CodeBlock
        lang="json"
        code={`{
  "scripts": {
    "docs": "hono-swagger generate",
    "docs:watch": "hono-swagger watch",
    "build": "hono-swagger generate && tsc"
  }
}`}
      />

      <H2>How Files Are Found</H2>
      <P>
        Like your runtime, the generator starts at the <strong>entry file</strong> and follows its
        imports. Only code your server actually loads is scanned, and only the app it serves is
        documented. Test helpers, seed scripts and other files your app never imports are ignored.
      </P>

      <H3>Entry detection</H3>
      <P>
        Without <code>entry</code> in the config, the first match is used:
      </P>
      <OL>
        <li>
          A <code>.ts</code> file in <code>module</code> or <code>main</code> of{" "}
          <code>package.json</code>.
        </li>
        <li>
          <code>src/index.ts</code>, <code>src/app.ts</code>, <code>src/server.ts</code>,{" "}
          <code>src/main.ts</code>.
        </li>
        <li>The same names in the project root.</li>
      </OL>
      <P>
        If the detected file serves no app (for example <code>src/index.ts</code> is only a barrel),
        all files under <code>src/</code> are scanned instead and a warning asks you to set{" "}
        <code>entry</code>.
      </P>

      <H3>How the entry serves the app</H3>
      <P>Any of these is recognized:</P>
      <CodeBlock
        code={`export default app;                          // Bun, Workers, Deno
export default { fetch: app.fetch, port: 3000 };
serve({ fetch: app.fetch, port: 3000 });     // @hono/node-server
Deno.serve(app.fetch);
export const handler = handle(app);          // Lambda, Vercel
export const app = new Hono();`}
      />

      <H3>What is followed</H3>
      <UL>
        <li>
          Static imports, including side-effect imports like <code>import './routes/users'</code>.
        </li>
        <li>
          Re-exports (<code>export * from './users'</code>) and barrel files.
        </li>
        <li>
          <code>import('./x')</code> and <code>require('./x')</code> with a fixed path.
        </li>
        <li>
          tsconfig path aliases such as <code>@/modules/users</code>.
        </li>
      </UL>
      <P>
        Type-only imports and packages in <code>node_modules</code> are skipped. A router that is
        imported but never mounted is reported, so a forgotten <code>app.route()</code> doesn't go
        unnoticed.
      </P>

      <H3>File-based routing</H3>
      <P>
        With file-based routing (for example HonoX), nothing imports the route files. Scan them by
        pattern instead:
      </P>
      <CodeBlock
        code={`export default defineConfig({
  info: { title: 'My API', version: '1.0.0' },
  include: ['app/routes/**/*.ts'],
});`}
      />

      <H2>Next Steps</H2>
      <UL>
        <li>
          <DocLink to="/routing">Routing &amp; JSDoc</DocLink>: what is detected and how to add
          summaries and tags.
        </li>
        <li>
          <DocLink to="/responses">Responses &amp; Errors</DocLink>: response helpers, envelopes and
          error classes.
        </li>
        <li>
          <DocLink to="/authentication">Authentication</DocLink>: bearer, cookies and better-auth.
        </li>
        <li>
          <DocLink to="/serving">Serving the UI</DocLink>: show the docs from your app.
        </li>
      </UL>
    </>
  );
}
