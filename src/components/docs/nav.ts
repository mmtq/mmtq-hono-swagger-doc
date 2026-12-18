export type NavItem = {
  to: string;
  label: string;
  /** Headings of the page shown as sub-items in the sidebar (hash = heading id). */
  children?: { hash: string; label: string }[];
};

export const NAV: NavItem[] = [
  { to: "/", label: "Introduction" },
  { to: "/configuration", label: "Getting Started" },
  { to: "/routing", label: "Routing & JSDoc" },
  { to: "/schemas", label: "Schemas & Validation" },
  {
    to: "/responses",
    label: "Responses & Errors",
    children: [{ hash: "start-here-how-a-response-gets-documented", label: "Start here" }],
  },
  {
    to: "/authentication",
    label: "Authentication & Security",
    children: [{ hash: "better-auth", label: "Better Auth" }],
  },
  { to: "/serving", label: "Serving the UI" },
  { to: "/reference", label: "Configuration Reference" },
  { to: "/cli", label: "CLI & API" },
];
