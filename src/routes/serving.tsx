import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocTable } from "@/components/docs/Prose";

export const Route = createFileRoute("/serving")({
  head: () => ({
    meta: [
      { title: "Serving the UI — @mmtq/hono-swagger" },
      {
        name: "description",
        content:
          "Serve Swagger UI from your Hono app, or use the static page next to the generated spec.",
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
        Show the docs from your Hono app with the <code>swaggerUI()</code> middleware, or open the
        static page that <code>generate</code> writes next to the spec.
      </Lead>

      <H2>From Your Hono App</H2>
      <CodeBlock
        code={`import { swaggerUI } from '@mmtq/hono-swagger/helpers';
import spec from '../docs/openapi.json' with { type: 'json' };

/** @openapi-ignore */
app.get('/openapi.json', (c) => c.json(spec));

/** @openapi-ignore */
app.get('/docs', swaggerUI({ url: '/openapi.json' }));`}
      />
      <P>
        Mark both routes with <code>@openapi-ignore</code> so they don't appear in the docs
        themselves. Importing the JSON bundles the spec into your build. To read it at runtime
        instead, use <code>fs.readFile</code> or your runtime's static file middleware.
      </P>

      <H3>Options</H3>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [<code>url</code>, "required", "URL of the OpenAPI document"],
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
      <CodeBlock
        code={`app.get('/docs', swaggerUI({
  url: '/openapi.json',
  title: 'Acme API',
  persistAuthorization: true,
  config: { docExpansion: 'none', filter: true },
}));`}
      />
      <Callout>
        The page is built once when the middleware is created, and every value is escaped, so it is
        safe to put user-facing titles in it.
      </Callout>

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
