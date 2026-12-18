import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, DocTable, OL, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/serving")({
  head: () => ({
    meta: [
      { title: "Serving the UI — @mmtq/hono-swagger" },
      {
        name: "description",
        content:
          "Serve Swagger UI and the OpenAPI document from your Hono app, hide them in production, show several definitions such as better-auth, or use the static page.",
      },
    ],
  }),
  component: Serving,
});

function Serving() {
  return (
    <>
      <H1>Serving the UI</H1>
      <Lead>
        Show the docs from your Hono app with the <code>apiDocs()</code> and{" "}
        <code>swaggerUI()</code> helpers, keep them out of production, or open the static page that{" "}
        <code>generate</code> writes next to the spec.
      </Lead>

      <H2>From Your Hono App</H2>
      <CodeBlock
        code={`import { apiDocs, swaggerUI } from '@mmtq/hono-swagger/helpers';

/** @openapi-ignore */
app.get('/openapi.json', apiDocs({ file: './docs/openapi.json' }));

/** @openapi-ignore */
app.get('/docs', swaggerUI({ url: '/openapi.json' }));`}
      />
      <P>
        Mark both routes with <code>@openapi-ignore</code> so they don't appear in the docs
        themselves. <code>apiDocs()</code> reads the file on the first request and keeps it in
        memory. On runtimes without a file system, such as Cloudflare Workers, pass the document
        itself:
      </P>
      <CodeBlock
        code={`import spec from '../docs/openapi.json' with { type: 'json' };

app.get('/openapi.json', apiDocs({ spec }));`}
      />

      <H3>swaggerUI() options</H3>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [<code>url</code>, "required*", "URL of the OpenAPI document (*not needed with urls)"],
          [
            <code>urls</code>,
            "-",
            <>
              Several definitions with a dropdown, as <code>{"[{ name, url }]"}</code>. See{" "}
              <DocLink to="/serving#several-definitions">Several Definitions</DocLink>
            </>,
          ],
          [<code>primaryName</code>, "first of urls", "Definition selected when the page opens"],
          [
            <code>enabled</code>,
            <>
              <code>false</code> in production
            </>,
            <>
              Serve the page or answer 404. See{" "}
              <DocLink to="/serving#docs-in-production">Docs in Production</DocLink>
            </>,
          ],
          [<code>title</code>, <code>API Reference</code>, "Page title"],
          [
            <code>persistAuthorization</code>,
            <code>false</code>,
            <>
              Keep entered tokens and API keys across reloads (stored in <code>localStorage</code>)
            </>,
          ],
          [
            <code>withCredentials</code>,
            <code>false</code>,
            "Send cookies with requests to another origin (needs CORS with credentials)",
          ],
          [
            <code>cdn</code>,
            "unpkg, swagger-ui-dist 5",
            "Base URL of swagger-ui-dist; point it at your own copy for a strict CSP or offline use",
          ],
          [
            <code>config</code>,
            "-",
            "Any other SwaggerUIBundle option, such as docExpansion or filter",
          ],
        ]}
      />
      <H3>apiDocs() options</H3>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [
            <code>file</code>,
            "-",
            "Path of the generated openapi.json, read on the first request (Node, Bun, Deno)",
          ],
          [
            <code>spec</code>,
            "-",
            "The document itself, as an object, a JSON string or a function returning one",
          ],
          [
            <code>enabled</code>,
            <>
              <code>false</code> in production
            </>,
            "Serve the document or answer 404",
          ],
        ]}
      />
      <Callout>
        The Swagger UI page is built once when <code>swaggerUI()</code> is called, and every value
        is escaped, so it is safe to put user-facing titles in it.
      </Callout>

      <H2>Docs in Production</H2>
      <Lead>
        Both the page and the OpenAPI document can be switched off, separately. The document is the
        complete list of your routes, so hide both.
      </Lead>
      <P>
        If you know Spring Boot, these are the same two switches that{" "}
        <code>springdoc.swagger-ui.enabled</code> and <code>springdoc.api-docs.enabled</code> give
        you:
      </P>
      <DocTable
        head={["Spring Boot", "Here", "Controls"]}
        rows={[
          [
            <code>springdoc.swagger-ui.enabled</code>,
            <code>swaggerUI({"{ enabled }"})</code>,
            "The Swagger UI page",
          ],
          [
            <code>springdoc.api-docs.enabled</code>,
            <code>apiDocs({"{ enabled }"})</code>,
            "The OpenAPI document (openapi.json)",
          ],
        ]}
      />
      <CodeBlock
        code={`// Off in production, on everywhere else: this is the default, you don't have to write it
app.get('/openapi.json', apiDocs({ file: './docs/openapi.json' }));
app.get('/docs', swaggerUI({ url: '/openapi.json' }));

// Your own rule, for example a flag you set only on staging
const expose = process.env.EXPOSE_DOCS === 'true';
app.get('/openapi.json', apiDocs({ file: './docs/openapi.json', enabled: expose }));
app.get('/docs', swaggerUI({ url: '/openapi.json', enabled: expose }));`}
      />
      <UL>
        <li>
          <strong>The default depends on NODE_ENV.</strong> With <code>NODE_ENV=production</code>{" "}
          both are off; otherwise both are on. An explicit <code>true</code> or <code>false</code>{" "}
          always wins, so a public API can opt in with <code>enabled: true</code>.
        </li>
        <li>
          <strong>A disabled route is a 404.</strong> It answers exactly like a route that doesn't
          exist, and your <code>app.notFound</code> handler runs. The file is never read.
        </li>
        <li>
          <strong>You are told once.</strong> When the default switched a route off, one{" "}
          <code>[hono-swagger] ... is disabled because NODE_ENV=production</code> line is logged at
          startup, so a 404 on your production-mode laptop isn't a mystery.
        </li>
        <li>
          <strong>It is decided when the server starts,</strong> not when you build, so the same
          build output is safe to deploy to every environment.
        </li>
      </UL>

      <H3>Keeping the files out of the build</H3>
      <P>
        The config has matching switches for what <code>generate</code> writes. Both default to{" "}
        <code>true</code>, because <code>NODE_ENV</code> is often not set while building:
      </P>
      <CodeBlock
        code={`export default defineConfig({
  swaggerUi: { enabled: false },   // or swaggerUi: false: no index.html
  apiDocs: { enabled: false },     // no openapi.json or swagger.yaml, and no page either
});`}
      />
      <Callout>
        <strong>Hiding a route is not the same as removing the file.</strong> Don't serve the whole{" "}
        <code>docs/</code> folder with a static file middleware in production: the files are still
        there. Use <code>apiDocs()</code>, or turn the build switches off and don't import the
        files. Files left over from an earlier run aren't deleted; run{" "}
        <code>hono-swagger clean</code> first.
      </Callout>

      <H2>Several Definitions</H2>
      <P>
        Swagger UI can show more than one OpenAPI document, with a <em>Select a definition</em>{" "}
        dropdown at the top. The usual case is better-auth: its endpoints are documented by its own
        schema, and mixing them into your spec would add routes you don't own.
      </P>
      <H3>In the static page</H3>
      <CodeBlock
        code={`export default defineConfig({
  swaggerUi: {
    primaryName: 'Application API',   // your API's name in the dropdown; default: info.title
    specs: [
      { name: 'Better Auth', file: 'auth.openapi.json' },                       // a saved file
      // { name: 'Better Auth', url: '/api/auth/open-api/generate-schema' },    // or a live URL
    ],
  },
});`}
      />
      <UL>
        <li>
          <strong>
            <code>file</code>
          </strong>{" "}
          is relative to the config file. It is copied next to <code>openapi.json</code>, so the
          page works offline and in CI. A missing file is a warning, not an error. Keep it outside{" "}
          <code>outputDir</code>, which <code>clean</code> deletes.
        </li>
        <li>
          <strong>
            <code>url</code>
          </strong>{" "}
          is used as written. It works when the docs are served by your app, on the same origin.
        </li>
        <li>Your own API is always listed first.</li>
      </UL>

      <H3>Saving better-auth's schema</H3>
      <OL>
        <li>
          Enable <code>plugins: [openAPI()]</code> (from <code>better-auth/plugins</code>).
        </li>
        <li>With your dev server running, save the schema, and commit the file:</li>
      </OL>
      <CodeBlock
        lang="bash"
        code={`npx hono-swagger auth-schema http://localhost:3000/api/auth/open-api/generate-schema
# options: --out <file>   --header "Cookie: ..."   --timeout <ms>`}
      />
      <P>
        Run it again when you add or remove an auth plugin. It works for any OpenAPI document, not
        only better-auth's. Errors say what to do: a 404 points at the plugin, a 401 at{" "}
        <code>--header</code>, an HTML page at the right endpoint.
      </P>

      <H3>From your own app</H3>
      <P>The helper takes the same list:</P>
      <CodeBlock
        code={`app.get('/docs', swaggerUI({
  urls: [
    { name: 'Application API', url: '/openapi.json' },
    { name: 'Better Auth', url: '/api/auth/open-api/generate-schema' },
  ],
}));`}
      />
      <P>
        The dropdown needs Swagger UI's standalone layout, which the helper and the static page load
        for you whenever there is more than one definition.
      </P>

      <H2>Static Page</H2>
      <P>
        <code>generate</code> also writes <code>index.html</code> next to <code>openapi.json</code>{" "}
        in your <code>outputDir</code>. Host that folder anywhere (S3, GitHub Pages, your CDN), or
        preview it locally:
      </P>
      <CodeBlock lang="bash" code={`npx hono-swagger serve --port 8080`} />
      <P>
        Configure the static page in <code>openapi.config.ts</code>, or turn it off:
      </P>
      <CodeBlock
        code={`swaggerUi: {
  title: 'Acme API',
  persistAuthorization: true,
  withCredentials: false,
  cdn: 'https://cdn.example.com/swagger-ui',
  options: { docExpansion: 'list' },
},
// swaggerUi: false,`}
      />
      <P>
        When JSON output is turned off (<code>formats: ['yaml']</code>), the page loads{" "}
        <code>swagger.yaml</code> instead.
      </P>
    </>
  );
}
