import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, DocTable, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/routing")({
  head: () => ({
    meta: [
      { title: "Routing & JSDoc — hono-swagger" },
      {
        name: "description",
        content:
          "Which Hono routing patterns are detected, and how to add summaries, tags and overrides with JSDoc.",
      },
    ],
  }),
  component: Routing,
});

const TAGS: [string, string][] = [
  ["First line", "The summary. The following lines become the description."],
  ["@summary <text>", "Summary, when you don't want to use the first line."],
  ["@description <text>", "Longer description."],
  ["@tags A, B", "Groups the operation under tags. Also one @tag per tag."],
  [
    "@operationId <id>",
    "Custom operation ID. Otherwise one is generated from method and path, always unique.",
  ],
  ["@security <scheme>", "Security for this route. See Authentication."],
  ["@public", "No authentication, overriding global or middleware security."],
  [
    "@response <status> [{Schema}] [text]",
    "Adds or describes a response, e.g. @response 404 {ErrorSchema} User not found.",
  ],
  [
    "@body [content-type] {Schema} [text]",
    "States a request body the generator cannot see. JSON unless a content type is given.",
  ],
  ["@formFile <name> [text]", "Adds a file to a multipart body. [name] makes it optional."],
  ["@deprecated", "Marks the operation as deprecated."],
  ["@openapi-ignore", "Leaves the route out of the docs."],
  ["@openapi-override <json>", "Deep-merged into the generated operation, for anything else."],
];

function Routing() {
  return (
    <>
      <H1>Routing &amp; JSDoc</H1>
      <Lead>
        Write your Hono routes the way you normally do. This page lists what is detected and how to
        add the parts code can't express, such as summaries and tags.
      </Lead>

      <H2>A Complete Example</H2>
      <CodeBlock
        code={`import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';

export const User = z.object({
  id: z.string().uuid(),
  name: z.string(),
  age: z.number().int().min(0),
});

/** @tags Users */
export const users = new Hono();

/**
 * Get a user by ID
 * Fetches a user from the database.
 */
users.get('/:id', zValidator('param', z.object({ id: z.string().uuid() })), async (c) => {
  const { id } = c.req.valid('param');
  const user = await userService.get(id);   // throws NotFoundError -> 404
  return c.json(user);                      // 200, body type from TypeScript
});

// src/index.ts
const app = new Hono().basePath('/api');
app.route('/users', users);                 // GET /api/users/{id}
export default app;`}
      />

      <H2>What Is Detected</H2>
      <H3>Routes and routers</H3>
      <UL>
        <li>
          <code>app.get/post/put/patch/delete/options/head</code> and{" "}
          <code>app.on([...methods], path | paths)</code>.
        </li>
        <li>
          Chained routes: <code>new Hono().get(...).post(...)</code>, including the RPC style.
        </li>
        <li>
          <code>basePath()</code> and <code>app.route()</code> mounts at any depth. Circular mounts
          are reported, not followed.
        </li>
        <li>
          Any folder layout:{" "}
          <code>
            src/modules/&lt;name&gt;/{"{"}routes,controller,service,schema{"}"}.ts
          </code>
          , route registries, barrel <code>index.ts</code> files, default or named exports.
        </li>
        <li>
          Modules registered in a loop over a constant list:{" "}
          <code>for (const m of modules) app.route(m.path, m.router)</code>,{" "}
          <code>modules.forEach(...)</code>, <code>Object.entries(routers)</code>.
        </li>
        <li>
          Paths from constants, enums, template literals and <code>as const</code> objects, also
          imported from other files.
        </li>
      </UL>

      <H3>Hono path syntax</H3>
      <DocTable
        head={["Hono path", "OpenAPI"]}
        rows={[
          [
            <code>/users/:id</code>,
            <>
              <code>/users/{"{id}"}</code> with a path parameter
            </>,
          ],
          [
            <code>/posts/:id{"{[0-9]+}"}</code>,
            <>
              The regex becomes the parameter's <code>pattern</code>
            </>,
          ],
          [<code>/files/:name?</code>, "Two paths: with and without the optional segment"],
        ]}
      />

      <H3>Handlers</H3>
      <UL>
        <li>Inline functions, named functions and handlers imported from controller files.</li>
        <li>
          <code>factory.createHandlers(...)</code> and <code>createMiddleware(...)</code>.
        </li>
        <li>
          Middleware passed to the route, and <code>app.use(pattern, ...)</code> on the app or a
          parent app.
        </li>
      </UL>

      <Callout>
        Anything that can't be resolved statically, such as a path computed at runtime or a router
        loaded from the file system, is reported by <code>generate</code> and <code>validate</code>{" "}
        instead of being guessed. <code>app.all()</code> is reported too: it matches every method,
        so it has no single OpenAPI operation. Use <code>app.on([...methods], path)</code> if you
        want it documented.
      </Callout>

      <H2>JSDoc Tags</H2>
      <P>Put a JSDoc comment directly above the route registration:</P>
      <DocTable
        head={["Tag", "Effect"]}
        rows={TAGS.map(([tag, desc]) => [<code>{tag}</code>, desc])}
      />

      <H3>Chained routes</H3>
      <P>Each route in a chain can have its own comment, placed directly before the method call:</P>
      <CodeBlock
        code={`export const posts = new Hono()
  /** List posts */
  .get('/', listPosts)
  /**
   * Create a post
   * @response 409 {ErrorSchema} Slug already taken
   */
  .post('/', zValidator('json', CreatePost), createPost);`}
      />

      <H3>Router-level tags</H3>
      <P>
        Put <code>@tags</code> on the statement that creates a router. Every route on it, and on
        routers mounted into it, gets the tag. A route's own <code>@tags</code> replaces it, and
        with nested routers the closest router with <code>@tags</code> wins.
      </P>
      <CodeBlock
        code={`/** @tags Products */
const products = new Hono();

products.get('/', listProducts);           // tags: Products
/** @tags Admin */
products.delete('/:id', deleteProduct);    // tags: Admin`}
      />

      <H3>Overrides</H3>
      <P>For anything the generator can't know, merge raw OpenAPI into the operation:</P>
      <CodeBlock
        code={`/**
 * Export users
 * @openapi-override {"responses": {"200": {"content": {"text/csv": {"schema": {"type": "string"}}}}}}
 */
app.get('/users/export', exportCsv);`}
      />

      <P>
        Next: <DocLink to="/schemas">Schemas &amp; Validation</DocLink> covers request bodies,
        query, params and headers.
      </P>
    </>
  );
}
