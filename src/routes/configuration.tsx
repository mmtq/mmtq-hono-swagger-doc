import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";

export const Route = createFileRoute("/configuration")({
  head: () => ({ meta: [{ title: "Installation & Configuration — @mmtq/hono-swagger" }, { name: "description", content: "Install @mmtq/hono-swagger and configure the OpenAPI generator." }] }),
  component: Config,
});

function Config() {
  return (
    <>
      <H1>Quick Start</H1>
      <H2>Installation</H2>
      <P>Ensure that <code>hono</code> and <code>zod</code> are installed in your project, then install the package:</P>
      <CodeBlock lang="bash" code={`npm install @mmtq/hono-swagger`} />

      <H2>Configure the Generator</H2>
      <P>Create an <code>openapi.config.ts</code> file in the root of your project:</P>
      <CodeBlock
        lang="typescript"
        code={`export default {
  info: {
    title: 'My Hono API',
    version: '1.0.0',
    description: 'Documentation generated at build-time!'
  },
  servers: [
    { url: 'http://localhost:3000', description: 'Local Server' }
  ],
  include: ['src/**/*.ts'], // Where your Hono routes live
  exclude: ['src/**/*.spec.ts'], // Files to ignore during scanning
  outputDir: 'docs', // Where the generated openapi.json and static UI will be saved
  formats: ['json'],
  swaggerUi: true // Set to false to disable generating static Swagger UI HTML
};`}
      />
      <Callout>
        <strong>Note:</strong> The CLI natively loads <code>.ts</code> configuration files out of the box using{" "}
        <code>jiti</code>, no need to compile it to JS or run via <code>tsx</code>!
      </Callout>
    </>
  );
}
