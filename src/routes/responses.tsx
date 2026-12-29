import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, DocTable, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/responses")({
  head: () => ({
    meta: [
      { title: "Responses & Errors — hono-swagger" },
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

      <H2>Start here: how a response gets documented</H2>
      <P>
        The generator never runs your code. It reads it the way TypeScript does, and for every{" "}
        <code>return</code> in a handler it asks one question: <em>what type is this?</em>{" "}
        Everything below is just a different way of giving it that type. Start with the first way
        and move down only when you need to.
      </P>

      <H3>1. Return c.json(...). Nothing extra to write.</H3>
      <CodeBlock
        code={`app.get('/products/:id', async (c) => {
  const product = await findProduct(c.req.param('id'));   // Product | undefined
  if (!product) return c.json({ message: 'Not found' }, 404);
  return c.json(product);
});`}
      />
      <P>
        TypeScript knows <code>product</code> is a <code>Product</code> once the{" "}
        <code>undefined</code> case has returned, so the docs get a 200 with the{" "}
        <code>Product</code> shape and a 404 with <code>{"{ message: string }"}</code>. This is the
        right default for most routes.
      </P>

      <H3>2. Use your own response helper</H3>
      <P>
        Most projects send every response through one function, so the envelope (<code>code</code>,{" "}
        <code>message</code>, <code>data</code>) is written once:
      </P>
      <CodeBlock
        code={`// lib/http.ts, written once
export interface ApiResponseBody<T> { code: number; message: string; data: T | null }

export const ApiResponse = <T>(c: Context, input: { code: ContentfulStatusCode; message: string; data?: T }) =>
  c.json<ApiResponseBody<T>>({ code: input.code, message: input.message, data: input.data ?? null }, input.code);

// in a route
app.get('/products/:id', async (c) => {
  const product = await getProduct(c.req.param('id'));   // throws NotFoundError (404) when missing
  return ApiResponse(c, { code: 200, message: 'Product retrieved', data: product });
});`}
      />
      <P>
        The docs get a 200 whose body is <code>ApiResponseBody&lt;Product&gt;</code>: TypeScript
        fills in <code>T</code> from the <code>data</code> you pass, so every route gets its own
        correct body. The status comes from the <code>code</code> you pass (<code>code: 404</code>{" "}
        documents a 404). The 404 from <code>getProduct</code> is found because the service throws
        an error with a known status (see Errors below).
      </P>
      <Callout>
        The one rule: let the helper return what <code>c.json(...)</code> returns. If you annotate
        it as returning <code>Response</code>, or cast it, the type is lost and the body shows as
        untyped.
      </Callout>

      <H3>3. Use typed() when you want a named schema</H3>
      <CodeBlock
        code={`import { typed } from 'hono-swagger/helpers';

const Product = z.object({ id: z.string(), name: z.string(), price: z.number() });

app.get('/products/:id', async (c) => typed(c, Product, await getProduct(c.req.param('id'))));`}
      />
      <P>
        With <code>c.json</code>, the body schema is written out inline wherever it is used. With{" "}
        <code>typed()</code> it appears once as <code>Product</code> and every route points to it,
        and TypeScript checks the data against the schema. At runtime <code>typed()</code> is
        exactly <code>c.json(data, status)</code>: it does not validate anything. Use it when you
        want a reusable name, or when a Zod schema already describes the response.
      </P>

      <H3>4. Add a @response comment when the generator cannot see it</H3>
      <CodeBlock
        code={`/**
 * @response 429 {RateLimitError} Too many requests
 */
app.post('/login', handler);`}
      />
      <P>
        The generator cannot know about a status that is only computed while the server runs, or a
        response that middleware sends from <code>app.use(...)</code>. A comment states it
        explicitly.
      </P>

      <H3>Which one?</H3>
      <P>
        Use 1 or 2 by default. Open Swagger UI: if the shapes are right, you are done. If you want a
        schema to show up under a name, use 3. If a response is missing, use 4. If the generator
        cannot work out a type (for example the data is typed <code>any</code>), nothing breaks:
        that response is still listed with its status, with an empty body schema that means "any
        JSON".
      </P>

      <H3>Requests work differently</H3>
      <P>
        A request is described by the Zod schema that checks it, either in <code>zValidator</code>{" "}
        or in your own code:
      </P>
      <CodeBlock
        code={`// The docs get the uuid format. No 400 is added: your code decides what a failure answers
app.get('/products/:id', async (c) => {
  const id = z.string().uuid().parse(c.req.param('id'));
  ...
});

// The docs get the uuid format, and a 400 is added automatically
app.get('/products/:id', zValidator('param', z.object({ id: z.string().uuid() })), async (c) => {
  const { id } = c.req.valid('param');
  ...
});`}
      />
      <P>
        Prefer <code>zValidator</code>. A JSON body you parse yourself,{" "}
        <code>schema.parse(await c.req.json())</code>, is documented too. See{" "}
        <DocLink to="/schemas">Schemas &amp; Validation</DocLink> for what is read without a
        validator.
      </P>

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
          [
            <code>c.body(data, 200, headers)</code>,
            <>
              The <code>Content-Type</code> you send, otherwise{" "}
              <code>application/octet-stream</code>
            </>,
          ],
          [<code>c.body(null, 204)</code>, "204 without content"],
          [
            <code>new Response(body, init)</code>,
            "When returned: its status, content type and data",
          ],
          [<code>Response.json(data, init)</code>, "When returned: JSON with its status"],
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
        The <code>Content-Type</code> can also be set before <code>c.body()</code> with{" "}
        <code>c.header()</code>. <code>c.text()</code> and <code>c.html()</code> only take one from
        their third argument, because Hono replaces any other.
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
          When a call leaves out a status that has a default (<code>status = 200</code>), the
          default is documented.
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
        code={`import { typed } from 'hono-swagger/helpers';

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
      <P>
        When a status has several causes, its description lists every message. A route with a
        validator that also answers 400 itself keeps the validation error body too.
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
          <code>documentUnauthorized: false</code>. If your app has an <code>app.onError</code>{" "}
          handler that answers a 401 with a JSON body, the 401 documents that body; without one it
          has no body. Override it on a route with <code>@response 401 ...</code>.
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
