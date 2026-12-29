import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, DocTable, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/schemas")({
  head: () => ({
    meta: [
      { title: "Schemas & Validation — hono-swagger" },
      {
        name: "description",
        content:
          "How request schemas are read from zValidator, Zod 3 and 4, schema factories and drizzle-zod.",
      },
    ],
  }),
  component: Schemas,
});

function Schemas() {
  return (
    <>
      <H1>Schemas &amp; Validation</H1>
      <Lead>
        Request bodies, query strings, path parameters, headers and cookies come from your
        validators, and from the Zod checks your own code runs on the request. The schemas are read
        from the source code and converted to OpenAPI 3.0.
      </Lead>

      <H2>Validators</H2>
      <P>
        Pass a validator as route middleware, as you would anyway for <code>c.req.valid()</code>:
      </P>
      <CodeBlock
        code={`app.post(
  '/users',
  zValidator('json', CreateUser),
  zValidator('query', z.object({ notify: z.coerce.boolean().optional() })),
  (c) => c.json(createUser(c.req.valid('json')), 201),
);`}
      />
      <DocTable
        head={["Target", "Documented as"]}
        rows={[
          [
            <code>json</code>,
            <>
              Request body, <code>application/json</code>
            </>,
          ],
          [
            <code>form</code>,
            <>
              Request body, <code>multipart/form-data</code> and{" "}
              <code>application/x-www-form-urlencoded</code> (multipart only when a field is a file)
            </>,
          ],
          [<code>query</code>, "Query parameters"],
          [<code>param</code>, "Path parameter schemas (types, formats, patterns)"],
          [<code>header</code>, "Header parameters"],
          [<code>cookie</code>, "Cookie parameters"],
        ]}
      />
      <P>
        Routes with a validator automatically get a <code>400</code> response with{" "}
        <code>@hono/zod-validator</code>'s error shape for your Zod version: with Zod 4 the error is{" "}
        <code>{"{ name, message }"}</code>, with Zod 3 it also has <code>issues</code>. Change it
        with <code>validationErrorResponse</code> in the config, or set it to <code>false</code>.
      </P>

      <H3>Custom validator wrappers</H3>
      <P>
        Aliased imports, validators stored in variables and your own wrapper functions are found
        automatically:
      </P>
      <CodeBlock
        code={`import { zValidator as v } from '@hono/zod-validator';

const validateJson = <T extends z.ZodTypeAny>(schema: T) =>
  zValidator('json', schema, (result, c) => {
    if (!result.success) return c.json({ message: 'Invalid body' }, 400);
  });

app.post('/a', v('json', A), handler);          // detected
app.post('/b', validateJson(B), handler);       // detected`}
      />
      <P>
        If a wrapper isn't found (for example it comes from a package), list its name in the config:{" "}
        <code>validators: ['myValidator']</code>. It must take <code>(target, schema)</code> like{" "}
        <code>zValidator</code>.
      </P>

      <H2>Requests Without a Validator</H2>
      <P>
        Inputs that your own code reads are documented too, as long as a Zod schema checks them.
        This works in the handler and in helpers that receive <code>c</code>, up to three calls
        deep:
      </P>
      <CodeBlock
        code={`export const parseCampusId = (c: Context) => {
  const result = z.coerce.number().int().positive().safeParse(c.req.query('campusId'));
  if (!result.success) throw new AppError(400, 'Invalid campusId');
  return result.data;
};

app.get('/days', (c) => c.json(listDays(parseCampusId(c))));   // required query parameter campusId`}
      />
      <UL>
        <li>
          <code>c.req.query</code>, <code>queries</code>, <code>param</code> and <code>header</code>{" "}
          are read, with <code>parse</code> or <code>safeParse</code>.{" "}
          <code>Schema.parse(c.req.query())</code> documents every field.
        </li>
        <li>
          An input is <strong>required</strong> only when a bad value ends the request. A{" "}
          <code>safeParse</code> with a fallback, a <code>try</code>/<code>catch</code> that accepts
          the failure, or <code>if (raw) schema.parse(raw)</code> makes it optional.
        </li>
        <li>
          Fields you set yourself, such as <code>userId</code> in{" "}
          <code>{"Schema.parse({ ...c.req.query(), userId })"}</code>, are left out because the
          client does not send them.
        </li>
        <li>
          No <code>400</code> is added, because your code decides what a failure answers. An error
          it throws is documented like any other.
        </li>
      </UL>

      <H3>JSON bodies</H3>
      <P>
        A body parsed as a whole is documented like <code>zValidator('json', schema)</code>, also
        when you store it in a variable first. It is optional when a bad or missing body is
        accepted:
      </P>
      <CodeBlock
        code={`app.post('/users', async (c) => {
  const body = CreateUser.parse(await c.req.json());   // request body: CreateUser
  return c.json(await createUser(body), 201);
});`}
      />

      <H3>Form bodies and uploads</H3>
      <P>
        Forms read with <code>c.req.formData()</code> or <code>c.req.parseBody()</code> are
        documented. Entries used as a <code>File</code> become file fields, and{" "}
        <code>schema.parse(fields)</code> adds the other fields:
      </P>
      <CodeBlock
        code={`app.post('/import', async (c) => {
  const form = await c.req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) return c.json({ message: 'file is required' }, 400);
  const options = ImportOptions.parse(Object.fromEntries(form));
  return c.json(await importRows(file, options));
});`}
      />
      <P>
        When a form is parsed with one of several schemas, only the fields all of them require are
        required.
      </P>
      <Callout>
        Not documented: a value read without a schema, JSON fields parsed one by one, and the body
        of a route that reads both JSON and a form. Use <code>zValidator</code>, or state the body
        with <code>@body</code> and <code>@formFile</code> (see{" "}
        <DocLink to="/routing">Routing &amp; JSDoc</DocLink>).
      </Callout>

      <H2>Zod Support</H2>
      <P>Zod 3 and Zod 4 APIs are both supported, including:</P>
      <UL>
        <li>
          Strings with formats (<code>email</code>, <code>uuid</code>, <code>url</code>,{" "}
          <code>datetime</code>, Zod 4's <code>z.email()</code>…), <code>min</code>/<code>max</code>
          /<code>length</code>, <code>regex</code>.
        </li>
        <li>
          Numbers, <code>int()</code>, bounds, <code>z.coerce.*</code>, booleans, dates, enums,
          native enums and literals.
        </li>
        <li>
          Objects and <code>extend</code>, <code>merge</code>, <code>pick</code>, <code>omit</code>,{" "}
          <code>partial</code>, <code>required</code>, <code>strict</code>, <code>catchall</code>,{" "}
          <code>keyof</code>.
        </li>
        <li>Arrays, tuples, records, unions, discriminated unions and intersections.</li>
        <li>
          <code>optional</code>, <code>nullable</code>, <code>nullish</code>, <code>default</code>,{" "}
          <code>describe</code>, <code>.meta()</code> / <code>.openapi()</code> metadata.
        </li>
        <li>
          <code>z.instanceof(File)</code>, documented as a binary file upload.
        </li>
        <li>
          Recursive schemas with <code>z.lazy</code>.
        </li>
      </UL>

      <H3>Named schemas become components</H3>
      <P>
        Object and enum schemas declared at module level are added to{" "}
        <code>components.schemas</code> and referenced with <code>$ref</code>, so <code>User</code>{" "}
        appears once in Swagger UI. Two different schemas with the same name in different files get
        distinct names (<code>Item</code>, <code>Item_2</code>).
      </P>

      <H3>Schemas from other files</H3>
      <P>
        Imports, re-exports, namespace imports (<code>S.User</code>) and tsconfig path aliases are
        all followed. Schema factories are evaluated per call:
      </P>
      <CodeBlock
        code={`export const Paginated = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() });

typed(c, Paginated(User), page);   // documented as { items: User[], nextCursor }`}
      />
      <P>
        Functions that return fields work too, also with arguments and an options object:{" "}
        <code>{"z.object({ ...listQueryFields(['date', 'name']) })"}</code>, or destructured:{" "}
        <code>{"const { page, limit } = paging()"}</code>. Fields added under a condition (
        <code>{"...(admin ? { role } : {})"}</code>) are optional when the condition is not known.
        Set a component's name with <code>{".meta({ id: 'SessionType' })"}</code>.
      </P>

      <H2>drizzle-zod</H2>
      <P>
        Schemas from <code>createSelectSchema</code>, <code>createInsertSchema</code> and{" "}
        <code>createUpdateSchema</code> work without configuration, including chained methods:
      </P>
      <CodeBlock
        code={`export const ProductInsert = createInsertSchema(products, {
  name: (s) => s.min(3).describe('Product name'),  // minLength 3 + description
  price: z.number().int().positive(),              // used as-is, like drizzle-zod does
})
  .omit({ id: true, createdAt: true })             // removed from the docs
  .extend({ tags: z.array(z.string()) });          // added`}
      />
      <UL>
        <li>
          Column types, nullability and which fields are optional on insert or update come from the
          schema's TypeScript type.
        </li>
        <li>
          Refinements written inline in the second argument are read from the code and applied to
          each column.
        </li>
        <li>
          <code>.omit</code>, <code>.pick</code>, <code>.extend</code>, <code>.merge</code>,{" "}
          <code>.partial</code> and <code>.required</code> work as on any Zod object.
        </li>
      </UL>
      <Callout>
        <strong>
          Install <code>@types/node</code>.
        </strong>{" "}
        drizzle-zod types its columns through Node's <code>Buffer</code> type. Without{" "}
        <code>@types/node</code> every column is typed as <code>Buffer</code> and the docs are
        wrong.
      </Callout>
      <P>
        Not included: constraints that only exist in the database, and refinements built dynamically
        (for example passed in from another function). Add them with an inline refinement or{" "}
        <code>@openapi-override</code>.
      </P>

      <H2>Schemas the Generator Can't Read</H2>
      <P>
        When a schema isn't written as Zod code the generator can follow, such as one from a
        package, one declared in a <code>.d.ts</code>, or a custom builder, it falls back to the
        schema's TypeScript output type. Shapes and types are correct; runtime-only constraints like{" "}
        <code>min</code> or formats are not included. This is reported as a note (shown with{" "}
        <code>--verbose</code>).
      </P>

      <P>
        Next: <DocLink to="/responses">Responses &amp; Errors</DocLink>.
      </P>
    </>
  );
}
