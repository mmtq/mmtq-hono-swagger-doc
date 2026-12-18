import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, DocTable, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/responses")({
  head: () => ({
    meta: [
      { title: "Responses & Errors — @mmtq/hono-swagger" },
      {
        name: "description",
        content:
          "How response bodies, status codes, response helpers, envelopes and thrown errors are documented.",
      },
    ],
  }),
  component: Responses,
});

function Responses() {
  return (
    <>
      <H1>Responses &amp; Errors</H1>
      <Lead>
        Response bodies come from TypeScript's types, so whatever your handler returns is what gets
        documented: plain objects, database rows, generic envelopes, class instances and errors.
      </Lead>

      <H2>Plain Responses</H2>
      <DocTable
        head={["In your handler", "Documented as"]}
        rows={[
          [
            <code>c.json(data, 201)</code>,
            <>
              201, <code>application/json</code>, body from the type of <code>data</code>
            </>,
          ],
          [
            <code>{"c.json<ApiResponse<User>>(...)"}</code>,
            "The declared type, not the literal's narrower type",
          ],
          [
            <code>c.text(...)</code>,
            <>
              <code>text/plain</code> string
            </>,
          ],
          [
            <code>c.html(...)</code>,
            <>
              <code>text/html</code> string
            </>,
          ],
          [<code>c.body(null, 204)</code>, "204 without content"],
          [<code>c.redirect(url, 301)</code>, "301 redirect (302 by default)"],
          [<code>c.notFound()</code>, "404"],
        ]}
      />
      <P>
        Every <code>return</code> path counts, so a handler that returns <code>c.json(user)</code>{" "}
        or <code>c.json(error, 404)</code> documents both responses. Status codes can be literals,
        constants, enums or a literal union type. Turn type inference off with{" "}
        <code>inferResponses: false</code>.
      </P>
      <P>
        Types are converted the way <code>JSON.stringify</code> outputs them: <code>Date</code>{" "}
        becomes a <code>date-time</code> string, functions and <code>undefined</code> are dropped,
        and optional properties stay optional.
      </P>

      <H2>Response Helpers</H2>
      <P>
        Most apps wrap responses in helpers. Any helper that receives the context <code>c</code> is
        followed: plain functions, static methods and class methods.
      </P>
      <CodeBlock
        code={`export interface ApiResponse<T> { success: boolean; message: string; data: T }

export const ok = <T>(c: Context, data: T, message = 'OK') =>
  c.json<ApiResponse<T>>({ success: true, message, data });

export const created = <T>(c: Context, data: T) =>
  c.json<ApiResponse<T>>({ success: true, message: 'Created', data }, 201);

export const fail = (c: Context, message: string, status: 400 | 404 | 409) =>
  c.json({ success: false, message }, status);

app.get('/users/:id', async (c) => {
  const user = await findUser(c.req.param('id'));
  if (!user) return fail(c, 'User not found', 404);   // 404
  return ok(c, user);                                  // 200 ApiResponse<User>
});`}
      />
      <UL>
        <li>
          <strong>Generics are filled in per call.</strong> <code>ok(c, user)</code> documents{" "}
          <code>ApiResponse&lt;User&gt;</code> and <code>ok(c, posts)</code> documents{" "}
          <code>ApiResponse&lt;Post[]&gt;</code>. This works because Hono's <code>c.json()</code>{" "}
          returns a typed response (the same type Hono's RPC client uses), and the helper passes it
          on.
        </li>
        <li>
          <strong>Status codes:</strong> from the helper's type when it is specific, otherwise from
          a literal passed to the call (<code>fail(c, msg, 404)</code>), otherwise from the status
          written inside the helper (the <code>201</code> in <code>created</code>), otherwise 200.
        </li>
        <li>
          A helper declared as returning a plain <code>Response</code> loses its body type, so the
          generator reads its body instead. Generic parameters then show as untyped.
        </li>
      </UL>

      <H3>Classes</H3>
      <P>
        Class instances are documented the way <code>JSON.stringify</code> serializes them: own
        fields are included; getters, methods and <code>#private</code> fields are not;{" "}
        <code>toJSON()</code> is respected.
      </P>
      <CodeBlock
        code={`class Paginated<T> {
  constructor(public items: T[], public page: number, public total: number) {}
  get pages() { return Math.ceil(this.total / 20); }   // not serialized, not documented
}

class Money {
  constructor(private cents: number) {}
  toJSON() { return { amount: this.cents / 100, currency: 'USD' }; }   // documented shape
}

app.get('/users', (c) => c.json(new Paginated(users, 1, 42)));   // { items: User[], page, total }`}
      />

      <H3>Named schemas with typed()</H3>
      <P>
        To document a response with a named Zod schema (shown once in Swagger UI as a{" "}
        <code>$ref</code>) and have TypeScript check the data against it, use <code>typed()</code>:
      </P>
      <CodeBlock
        code={`import { typed } from '@mmtq/hono-swagger/helpers';

app.get('/users/:id', (c) => typed(c, User, { id, name: 'Alice', age: 30 }));        // 200
app.post('/users', (c) => typed(c, User, newUser, 201));                            // 201`}
      />
      <P>
        At runtime <code>typed()</code> is just <code>c.json(data, status)</code>. It works with any
        schema library that implements Standard Schema, and with Zod 3 and 4.
      </P>

      <H2>Errors</H2>
      <P>
        Errors you throw are documented with their status code. The body is whatever your{" "}
        <code>app.onError</code> handler returns for that status.
      </P>
      <CodeBlock
        code={`export class AppError extends Error {
  constructor(public status: 400 | 401 | 403 | 404 | 409, message: string) { super(message); }
}
export class NotFoundError extends AppError {
  constructor(what: string) { super(404, \`\${what} not found\`); }
}

// services/user.service.ts
export async function getUser(id: string) {
  const user = await db.query.users.findFirst({ where: eq(users.id, id) });
  if (!user) throw new NotFoundError('User');
  return user;
}

// app.ts
app.onError((err, c) => {
  if (err instanceof AppError) return c.json({ success: false, message: err.message }, err.status);
  return c.json({ success: false, message: 'Internal error' }, 500);
});

app.get('/users/:id', async (c) => ok(c, await getUser(c.req.param('id'))));
// documented: 200 ApiResponse<User>, 404 { success: false, message }`}
      />

      <H3>Where the status comes from</H3>
      <UL>
        <li>
          A constructor argument named <code>status</code>, <code>statusCode</code> or{" "}
          <code>httpStatus</code>: <code>new AppError(404, '...')</code>.
        </li>
        <li>
          A subclass passing it to <code>super(404, ...)</code>, at any depth of inheritance.
        </li>
        <li>
          A field: <code>status = 409 as const</code>.
        </li>
        <li>
          <code>throw new HTTPException(401, ...)</code> and subclasses of it.
        </li>
      </UL>
      <P>
        Errors thrown inside functions the handler calls (services, guards, repositories) are found
        up to three calls deep, and so are errors thrown in middleware passed to the route (
        <code>app.get('/x', guard, handler)</code>).
      </P>

      <H3>Where the body comes from</H3>
      <UL>
        <li>
          With <code>app.onError</code>: the response it returns for that status. If it passes the
          error's status through (<code>err.status</code>), that response is used for every error
          status.
        </li>
        <li>
          A router's own <code>onError</code> wins over its parent's, as in Hono.
        </li>
        <li>
          Without <code>onError</code>, Hono answers <code>HTTPException</code> with its message as
          text and every other error with a plain 500. So only <code>HTTPException</code> is
          documented then, as <code>text/plain</code>.
        </li>
      </UL>

      <Callout>
        Not documented: <code>throw new Error()</code> without a status, a status only known at
        runtime (<code>new AppError(getStatus())</code>), and errors thrown more than three calls
        deep. Add those with <code>@response 404 {"{ErrorSchema}"} User not found</code>.
      </Callout>

      <H2>Automatic Responses</H2>
      <UL>
        <li>
          <strong>400</strong> on routes with a validator. Configure with{" "}
          <code>validationErrorResponse</code>.
        </li>
        <li>
          <strong>401</strong> on routes that require authentication. Disable with{" "}
          <code>documentUnauthorized: false</code>.
        </li>
      </UL>
      <P>
        Responses for the same status from different places are merged. If they have different
        bodies, the response lists each of them (<code>anyOf</code>).
      </P>

      <P>
        Next: <DocLink to="/authentication">Authentication &amp; Security</DocLink>.
      </P>
    </>
  );
}
