import { createFileRoute } from "@tanstack/react-router";
import { H1, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";

export const Route = createFileRoute("/serving")({
  head: () => ({ meta: [{ title: "Serving the UI — @mmtq/hono-swagger" }, { name: "description", content: "Serve Swagger UI directly from your Hono app." }] }),
  component: Serving,
});

function Serving() {
  return (
    <>
      <H1>Serve the Swagger UI</H1>
      <P>
        You can serve the generated Swagger UI directly from your Hono application using the included
        zero-dependency <code>swaggerUI</code> middleware:
      </P>
      <CodeBlock
        lang="typescript"
        code={`import { swaggerUI } from '@mmtq/hono-swagger/helpers';
import * as fs from 'fs/promises';

// 1. Serve the generated OpenAPI JSON
app.get('/docs/openapi.json', async (c) => {
  const spec = await fs.readFile('./docs/openapi.json', 'utf-8');
  return c.json(JSON.parse(spec));
});

// 2. Serve the Swagger UI!
/** @openapi-ignore */
app.get('/docs', swaggerUI({ url: '/docs/openapi.json' }));`}
      />
    </>
  );
}
