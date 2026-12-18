import { createFileRoute } from "@tanstack/react-router";
import { H1, H2, H3, Lead, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";
import { Callout } from "@/components/docs/Callout";
import { DocLink, DocTable, OL, UL } from "@/components/docs/Prose";

export const Route = createFileRoute("/authentication")({
  head: () => ({
    meta: [
      { title: "Authentication & Security — hono-swagger" },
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
        code={`import { defineConfig, securityPresets } from 'hono-swagger';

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

      <H2>Better Auth</H2>
      <P>
        Two separate things: protecting your routes with a better-auth session, and showing
        better-auth's own endpoints (<code>/api/auth/*</code>) in the docs.
      </P>

      <H3>Session cookie</H3>
      <P>Add the cookie scheme and tell the generator which middleware enforces it:</P>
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
      <UL>
        <li>
          <code>securityPresets.betterAuth()</code> documents the{" "}
          <code>better-auth.session_token</code> cookie. Pass <code>{"{ secure: true }"}</code> for
          the <code>__Secure-</code> prefix, or <code>{"{ cookiePrefix: 'myapp' }"}</code> if you
          changed better-auth's prefix.
        </li>
        <li>
          Routes registered after <code>app.use('/api/*', requireAuth)</code> get the lock and a{" "}
          <code>401</code> response. Use <code>@public</code> on the exceptions.
        </li>
        <li>
          If you use better-auth's <code>bearer()</code> plugin, add{" "}
          <code>securityPresets.bearer()</code> as well and map the middleware to{" "}
          <code>'Session | Bearer'</code>. See{" "}
          <a href="#signing-in-from-the-docs">Signing in from the docs</a> for cookie versus token.
        </li>
      </UL>

      <H3>Its own endpoints</H3>
      <P>
        Sign-in, sign-up, sessions and the rest are handled by better-auth, not by Hono routes you
        wrote, so the catch-all route above is hidden with <code>@openapi-ignore</code>. Adding them
        to your own spec would put dozens of routes you don't own into your API's docs. Instead,
        show them as a second definition in Swagger UI, picked from a dropdown at the top of the
        page. Your spec stays clean.
      </P>
      <OL>
        <li>
          Enable the plugin in better-auth: <code>plugins: [openAPI()]</code>, imported from{" "}
          <code>better-auth/plugins</code>.
        </li>
        <li>
          With your dev server running and better-auth's database tables created (
          <code>npx @better-auth/cli migrate</code>; without them the server answers{" "}
          <code>500</code>), save its schema. Do this again when you add or remove an auth plugin,
          and commit the file:
        </li>
      </OL>
      <CodeBlock
        lang="bash"
        code={`npx hono-swagger auth-schema http://localhost:3000/api/auth/open-api/generate-schema
# saves auth.openapi.json`}
      />
      <OL>
        <li>List it in the config:</li>
      </OL>
      <CodeBlock
        code={`export default defineConfig({
  entry: 'src/index.ts',
  swaggerUi: {
    primaryName: 'Application API',                              // default: info.title
    specs: [{ name: 'Better Auth', file: 'auth.openapi.json' }], // copied next to openapi.json
  },
});`}
      />
      <P>
        <code>generate</code> and <code>watch</code> stay offline: the build never needs a running
        server or a database, so CI and deploys work. To read the schema from the running app
        instead, use{" "}
        <code>{"{ name: 'Better Auth', url: '/api/auth/open-api/generate-schema' }"}</code>. All the
        options are on <DocLink to="/serving#several-definitions">Serving the UI</DocLink>.
      </P>

      <H3>Signing in from the docs</H3>
      <P>
        With both definitions in the dropdown you can sign in and call your own protected routes
        from the same page. better-auth gives you two ways to be authenticated:
      </P>
      <DocTable
        head={["", "Cookie", "Token (Bearer)"]}
        rows={[
          [
            "Setup",
            "Default, nothing to configure",
            <>
              Add the <code>bearer()</code> plugin to better-auth
            </>,
          ],
          [
            "How you get it",
            <>
              Set automatically on sign-in (<code>better-auth.session_token</code>, HttpOnly)
            </>,
            <>
              Returned in the <code>set-auth-token</code> response header of sign-in
            </>,
          ],
          [
            "How it is sent",
            "The browser attaches it to every request to the same origin",
            <>
              The client sends <code>Authorization: Bearer &lt;token&gt;</code>
            </>,
          ],
          [
            "In Swagger UI",
            "Sign in, then call any route. No Authorize step.",
            <>
              Copy the token, click <em>Authorize</em>, paste it under <code>bearerAuth</code>
            </>,
          ],
          [
            "Use it for",
            "Docs served by your app (same origin)",
            "Scripts, mobile apps, or docs on another origin",
          ],
        ]}
      />
      <P>
        Both are the same session, and <code>auth.api.getSession()</code> accepts either, so your
        routes don't care which one was used.
      </P>
      <OL>
        <li>
          Open the <strong>Better Auth</strong> definition, expand <code>POST /sign-in/email</code>,
          click <em>Try it out</em>, enter the email and password, and <em>Execute</em>.
        </li>
        <li>Cookie: switch back to your API and call a protected route. It already works.</li>
        <li>
          Token: copy <code>set-auth-token</code> from the response headers, click{" "}
          <em>Authorize</em> on your API's definition and paste it.
        </li>
      </OL>
      <Callout>
        <em>Authorize</em> is kept per definition. A token entered under Better Auth is not applied
        to your API's definition; authorize in each one you use. The cookie needs no Authorize.
      </Callout>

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
