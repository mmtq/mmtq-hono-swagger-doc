import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { DocLink, DocTable } from "@/components/docs/Prose";

export const Route = createFileRoute("/reference")({
  head: () => ({
    meta: [
      { title: "Configuration Reference — hono-swagger" },
      { name: "description", content: "Every option of openapi.config.ts." },
    ],
  }),
  component: Reference,
});

const c = (s: string) => <code>{s}</code>;

function Reference() {
  return (
    <>
      <H1>Configuration Reference</H1>
      <Lead>
        Every option of <code>openapi.config.ts</code>. Only <code>info</code> is required. Paths
        are relative to the config file.
      </Lead>

      <H2>Document</H2>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [
            c("info"),
            "required",
            <>
              {c("title")} and {c("version")}, plus optional {c("description")}, {c("contact")},{" "}
              {c("license")}, {c("termsOfService")}
            </>,
          ],
          [c("servers"), "-", "Server URLs shown in Swagger UI"],
          [c("tags"), "-", "Tag descriptions and order"],
          [c("externalDocs"), "-", "Link to external documentation"],
        ]}
      />

      <H2>Input</H2>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [
            c("entry"),
            "detected",
            <>
              File(s) that serve the app. Imports are followed from here. See{" "}
              <DocLink to="/configuration">how files are found</DocLink>
            </>,
          ],
          [
            c("include"),
            "-",
            <>
              Globs to scan instead of following imports (file-based routing). Ignored when{" "}
              {c("entry")} is set
            </>,
          ],
          [c("exclude"), c("[]"), "Globs never scanned and not followed from the entry"],
          [
            c("tsconfig"),
            <>{c("./tsconfig.json")} if present</>,
            "Used for path aliases, module resolution and library types",
          ],
        ]}
      />

      <H2>Output</H2>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [c("outputDir"), c("./docs"), "Where the files are written"],
          [
            c("formats"),
            c("['json', 'yaml']"),
            <>
              Writes {c("openapi.json")} and/or {c("swagger.yaml")}
            </>,
          ],
          [
            c("swaggerUi"),
            c("true"),
            <>
              Static {c("index.html")}: {c("false")}, or{" "}
              {c(
                "{ enabled, title, cdn, persistAuthorization, withCredentials, specs, primaryName, options }",
              )}
              . See Docs Output below
            </>,
          ],
          [
            c("apiDocs"),
            c("{ enabled: true }"),
            <>{c("{ enabled: false }")} writes no documents and no page. See Docs Output below</>,
          ],
        ]}
      />

      <H2>Docs Output</H2>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [
            c("swaggerUi.enabled"),
            c("true"),
            <>
              {c("false")} skips {c("index.html")} (same as {c("swaggerUi: false")})
            </>,
          ],
          [
            c("swaggerUi.specs"),
            "-",
            <>
              Other definitions for the dropdown:{" "}
              {c("[{ name: 'Better Auth', file: 'auth.openapi.json' }]")}, or {c("url")} instead of{" "}
              {c("file")}
            </>,
          ],
          [c("swaggerUi.primaryName"), c("info.title"), "Name of your own API in the dropdown"],
          [
            c("apiDocs.enabled"),
            c("true"),
            <>
              {c("false")} writes no {c("openapi.json")}, no {c("swagger.yaml")} and no page
            </>,
          ],
        ]}
      />
      <P>
        These control what <code>generate</code> writes. What your running app serves is decided at
        runtime, see <DocLink to="/serving#docs-in-production">Docs in Production</DocLink>. More on
        the dropdown in <DocLink to="/serving#several-definitions">Several Definitions</DocLink>.
      </P>

      <H2>Security</H2>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [c("securitySchemes"), "-", <>Named schemes; see {c("securityPresets")}</>],
          [
            c("security"),
            "-",
            <>Required by every route unless overridden, e.g. {c("[{ Session: [] }]")}</>,
          ],
          [
            c("securityMiddleware"),
            "-",
            <>Middleware name to scheme(s), e.g. {c("{ requireAuth: 'Session | Bearer' }")}</>,
          ],
          [
            c("autoDetectAuth"),
            c("true"),
            "Detect Hono's bearerAuth, jwt, jwk and basicAuth middleware",
          ],
          [c("documentUnauthorized"), c("true"), "Add a 401 response to protected routes"],
        ]}
      />
      <P>
        Details in <DocLink to="/authentication">Authentication &amp; Security</DocLink>.
      </P>

      <H2>Extraction</H2>
      <DocTable
        head={["Option", "Default", "Description"]}
        rows={[
          [
            c("validators"),
            c("[]"),
            <>Extra function names that behave like {c("zValidator(target, schema)")}</>,
          ],
          [
            c("inferResponses"),
            c("true"),
            <>Document {c("c.json()")} bodies from TypeScript types</>,
          ],
          [
            c("validationErrorResponse"),
            "zod-validator's error shape for your Zod version",
            <>Body of the automatic 400 response, or {c("false")}</>,
          ],
          [
            c("unresolvedThreshold"),
            c("0"),
            <>
              Max percentage of unresolved routes for {c("validate --ci")} and{" "}
              {c("generate --strict")}
            </>,
          ],
        ]}
      />

      <H2>Full Example</H2>
      <CodeBlock
        code={`import { defineConfig, securityPresets } from 'hono-swagger';

export default defineConfig({
  info: { title: 'Acme API', version: '2.3.0', description: 'Public API of Acme' },
  servers: [
    { url: 'https://api.acme.com', description: 'Production' },
    { url: 'http://localhost:3000', description: 'Local' },
  ],
  tags: [{ name: 'Users', description: 'Accounts and profiles' }],

  entry: 'src/index.ts',
  exclude: ['src/dev/**'],

  outputDir: 'docs',
  formats: ['json'],
  swaggerUi: { title: 'Acme API', persistAuthorization: true },

  securitySchemes: {
    Session: securityPresets.betterAuth(),
    Bearer: securityPresets.bearer({ bearerFormat: 'JWT' }),
  },
  securityMiddleware: { requireAuth: 'Session | Bearer' },

  validationErrorResponse: {
    type: 'object',
    properties: { success: { type: 'boolean' }, message: { type: 'string' } },
  },
});`}
      />
      <P>
        The file can be {c("openapi.config.{ts,mts,cts,js,mjs,cjs,json}")}, and may export an
        (async) function that returns the config. Point the CLI at another file with{" "}
        {c("--config <path>")}.
      </P>
    </>
  );
}
