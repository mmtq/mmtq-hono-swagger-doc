import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";

export const Route = createFileRoute("/routing")({
  head: () => ({ meta: [{ title: "Routing & JSDoc — @mmtq/hono-swagger" }, { name: "description", content: "Write typed Hono routes and enrich them with JSDoc tags." }] }),
  component: Routing,
});

const TAGS = [
  { tag: "@summary <text>", desc: "Short one-line summary of the route." },
  { tag: "@description <text>", desc: "Longer description shown in the docs." },
  { tag: "@tags <comma, separated, tags>", desc: "Group routes under tags." },
  { tag: "@deprecated", desc: "Marks the route as deprecated." },
  { tag: "@openapi-ignore", desc: "Hides the route from the generated documentation." },
];

function Routing() {
  return (
    <>
      <H1>Write Your Routes</H1>
      <P>
        Write your Hono routes like normal, using <code>@hono/zod-validator</code>. To strongly type your API
        responses, wrap your JSON responses in the <code>typed()</code> helper from{" "}
        <code>@mmtq/hono-swagger/helpers</code>. You can also use standard JSDoc comments to enrich your
        documentation!
      </P>

      <CodeBlock
        lang="typescript"
        code={`import { Hono } from 'hono';
import { z } from 'zod';
import { zValidator } from '@hono/zod-validator';
import { typed } from '@mmtq/hono-swagger/helpers';

const app = new Hono();

export const UserSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  age: z.number().int().min(0)
});

/**
 * @summary Get a user by ID
 * @description Fetches a user securely from the database.
 * @tags Users
 */
app.get('/users/:id', zValidator('param', z.object({ id: z.string() })), (c) => {
  const { id } = c.req.valid('param');

  // typed() ensures your response matches UserSchema!
  return typed(c, UserSchema, { id, name: 'Alice', age: 30 });
});`}
      />

      <H2>Supported JSDoc Tags</H2>
      <div className="mt-4 overflow-hidden rounded-xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.03] text-left text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-4 py-3 font-medium">Tag</th>
              <th className="px-4 py-3 font-medium">Description</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {TAGS.map((t) => (
              <tr key={t.tag} className="transition hover:bg-white/[0.02]">
                <td className="px-4 py-3 align-top"><code>{t.tag}</code></td>
                <td className="px-4 py-3 text-zinc-400">{t.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
