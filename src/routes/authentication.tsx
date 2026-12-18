import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, DocTable, OL, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/authentication")({
  head: () => ({
    meta: [
      { title: "Authentication & Security — @mmtq/hono-swagger" },
      {
        name: "description",
        content: "Document bearer tokens, JWT, API keys, cookies and better-auth sessions.",
      },
    ],
  }),
  component: Auth,
});

function Auth() {
  return (
    <>
      <H1>Authentication &amp; Security</H1>
      <Lead>
        Define your security schemes once in the config. Which routes need them is worked out from
        your auth middleware, so protected routes are marked without annotating each one.
      </Lead>

      <H2>Security Schemes</H2>
      <P>
        <code>securityPresets</code> covers the common cases:
      </P>
      <CodeBlock
        code={`import { defineConfig, securityPresets } from '@mmtq/hono-swagger';

export default defineConfig({
  info: { title: 'My API', version: '1.0.0' },
  securitySchemes: {
    Bearer: securityPresets.bearer({ bearerFormat: 'JWT' }),  // Authorization: Bearer <token>
    Session: securityPresets.betterAuth(),                     // better-auth.session_token cookie
    ApiKey: securityPresets.apiKeyHeader('x-api-key'),
  },
});`}
      />
      <DocTable
        head={["Preset", "Scheme"]}
        rows={[
          [
            <code>bearer(options?)</code>,
            <>
              HTTP bearer; <code>bearerFormat</code> and <code>description</code> are optional
            </>,
          ],
          [<code>basic()</code>, "HTTP basic"],
          [<code>apiKeyHeader(name)</code>, "API key in a header"],
          [<code>apiKeyQuery(name)</code>, "API key in a query parameter"],
          [<code>cookie(name)</code>, "API key in a cookie, for any session cookie"],
          [
            <code>betterAuth(options?)</code>,
            <>
              The better-auth session cookie (<code>better-auth.session_token</code>, with the{" "}
              <code>__Secure-</code> prefix when secure)
            </>,
          ],
          [<code>oauth2(flows)</code>, "OAuth 2 flows with scopes"],
          [<code>openIdConnect(url)</code>, "OpenID Connect discovery URL"],
        ]}
      />
      <P>You can also write scheme objects by hand, exactly as in the OpenAPI spec.</P>

      <H2>Which Routes Are Protected</H2>
      <P>A route's security is decided in this order. The first one that applies wins:</P>
      <OL>
        <li>
          <strong>JSDoc on the route:</strong> <code>@security Bearer</code> or <code>@public</code>
          .
        </li>
        <li>
          <strong>Auth middleware passed to the route:</strong>{" "}
          <code>app.get('/me', requireAuth, handler)</code>.
        </li>
        <li>
          <strong>
            Auth middleware from <code>app.use(pattern, ...)</code>
          </strong>{" "}
          on the app or any parent it is mounted in. As in Hono, it applies to routes registered
          after it that match the pattern.
        </li>
        <li>
          <strong>
            Global <code>security</code>
          </strong>{" "}
          from the config.
        </li>
      </OL>

      <H3>Built-in Hono middleware</H3>
      <P>
        Hono's <code>bearerAuth</code> (<code>hono/bearer-auth</code>), <code>jwt</code> (
        <code>hono/jwt</code>, including <code>jwt({"{ cookie: 'token' }"})</code>),{" "}
        <code>jwk</code> and <code>basicAuth</code> are detected without configuration. A matching
        scheme from your config is reused; otherwise one is added. Turn this off with{" "}
        <code>autoDetectAuth: false</code>.
      </P>

      <H3>Your own middleware</H3>
      <P>Map your middleware by name to the scheme(s) it enforces:</P>
      <CodeBlock
        code={`export default defineConfig({
  // ...
  securityMiddleware: {
    requireAuth: 'Session | Bearer',    // either one is accepted
    requireAdmin: 'Session & ApiKey',   // both are required
  },
});`}
      />
      <P>
        Names are matched through imports and aliases, and also work for middleware created with{" "}
        <code>createMiddleware()</code> or stored in variables.
      </P>

      <H3>Global security</H3>
      <P>If almost every route is protected, require it globally and mark the exceptions:</P>
      <CodeBlock
        code={`// openapi.config.ts
security: [{ Session: [] }, { Bearer: [] }],   // Session OR Bearer

// routes
/** @public */
app.get('/health', (c) => c.text('ok'));`}
      />

      <H3>JSDoc syntax</H3>
      <DocTable
        head={["Tag", "Meaning"]}
        rows={[
          [<code>@security Bearer</code>, "One scheme"],
          [<code>@security Session | Bearer</code>, "Either scheme"],
          [<code>@security Session &amp; ApiKey</code>, "Both schemes together"],
          [<code>@security OAuth2 read:users write:users</code>, "Scheme with scopes"],
          [<code>{'@security [{"Bearer": []}]'}</code>, "Raw OpenAPI security requirement"],
          [<code>@public</code>, "No authentication"],
        ]}
      />
      <P>
        Protected operations get a <code>401</code> response automatically (
        <code>documentUnauthorized: false</code> turns it off). <code>validate</code> warns about
        scheme names that aren't defined.
      </P>

      <H2>better-auth</H2>
      <CodeBlock
        code={`// openapi.config.ts
securitySchemes: { Session: securityPresets.betterAuth() },
securityMiddleware: { requireAuth: 'Session' },

// middleware/auth.ts
export const requireAuth = createMiddleware(async (c, next) => {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session) throw new HTTPException(401, { message: 'Unauthorized' });
  c.set('user', session.user);
  await next();
});

// app.ts
/** @openapi-ignore */
app.on(['GET', 'POST'], '/api/auth/*', (c) => auth.handler(c.req.raw));
app.use('/api/*', requireAuth);`}
      />
      <P>
        better-auth's own endpoints (<code>/api/auth/*</code>) are handled by better-auth, so hide
        that catch-all route. To document them too, use better-auth's OpenAPI plugin and show both
        documents in Swagger UI.
      </P>

      <H2>Trying Requests in Swagger UI</H2>
      <UL>
        <li>
          <strong>Bearer tokens and API keys:</strong> click <em>Authorize</em> and paste the value.
          With <code>persistAuthorization: true</code> it survives page reloads (stored in{" "}
          <code>localStorage</code>).
        </li>
        <li>
          <strong>Cookies (better-auth, sessions):</strong> browsers don't let Swagger UI set the{" "}
          <code>Cookie</code> header. Serve the docs from the same origin as the API and sign in
          through your app first; the browser then sends the cookie itself.
        </li>
        <li>
          <strong>Docs on a different origin:</strong> pass <code>withCredentials: true</code>, and
          enable CORS on the API with <code>credentials: true</code> and an explicit{" "}
          <code>origin</code>.
        </li>
      </UL>
      <Callout>
        See <DocLink to="/serving">Serving the UI</DocLink> for the <code>swaggerUI()</code>{" "}
        options.
      </Callout>
    </>
  );
}
