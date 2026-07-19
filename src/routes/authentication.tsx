import { createFileRoute } from "@tanstack/react-router";
import { H1, H3, P } from "@/components/docs/DocsLayout";
import { CodeBlock } from "@/components/docs/CodeBlock";

export const Route = createFileRoute("/authentication")({
  head: () => ({ meta: [{ title: "Authentication & Security — @mmtq/hono-swagger" }, { name: "description", content: "Define global security schemes and protect routes with JSDoc." }] }),
  component: Auth,
});

function Auth() {
  return (
    <>
      <H1>Add Authentication (Optional)</H1>
      <P>
        You can easily define global security schemes (like Bearer Tokens, API Keys, or Cookies) in your{" "}
        <code>openapi.config.ts</code>, and then protect specific routes using the <code>@security</code> JSDoc tag!
      </P>

      <H3>1. Update openapi.config.ts</H3>
      <CodeBlock
        lang="typescript"
        code={`export default {
  // ...
  securitySchemes: {
    BearerAuth: {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT'
    },
    CookieAuth: {
      type: 'apiKey',
      in: 'cookie',
      name: 'session_id'
    }
  }
};`}
      />

      <H3>2. Protecting a Route</H3>
      <CodeBlock
        lang="typescript"
        code={`/**
 * @summary Fetch user profile
 * @security [{"BearerAuth": []}]
 */
app.get('/profile', (c) => {
  // ...
});`}
      />
    </>
  );
}
