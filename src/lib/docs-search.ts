/**
 * Client-side search over the docs. The index is built from the pages themselves (each page is rendered
 * once, off screen, through the real router), so it can never drift from the content. It is built lazily,
 * the first time the search is used.
 */
import { NAV } from "@/components/docs/nav";

export type SearchEntry = {
  path: string;
  /** Title of the page (its h1). */
  page: string;
  /** Heading of the section; the page title for the text before the first heading. */
  heading: string;
  /** Heading id for the #hash link; empty for the top of the page. */
  id: string;
  text: string;
};

export type SearchResult = {
  entry: SearchEntry;
  score: number;
  /** Snippet split into plain and highlighted parts. */
  parts: { text: string; hit: boolean }[];
};

let indexPromise: Promise<SearchEntry[]> | undefined;

export function loadSearchIndex(): Promise<SearchEntry[]> {
  indexPromise ??= buildIndex().catch((error) => {
    indexPromise = undefined; // allow a retry
    throw error;
  });
  return indexPromise;
}

const squash = (text: string) => text.replace(/\s+/g, " ").trim();

async function buildIndex(): Promise<SearchEntry[]> {
  const [{ renderToStaticMarkup }, router, { QueryClient }, { routeTree }, { createElement }] =
    await Promise.all([
      import("react-dom/server"),
      import("@tanstack/react-router"),
      import("@tanstack/react-query"),
      import("@/routeTree.gen"),
      import("react"),
    ]);

  const entries: SearchEntry[] = [];
  for (const item of NAV) {
    const instance = router.createRouter({
      routeTree,
      context: { queryClient: new QueryClient() },
      history: router.createMemoryHistory({ initialEntries: [item.to] }),
    });
    await instance.load();
    const html = renderToStaticMarkup(createElement(router.RouterProvider, { router: instance }));
    entries.push(...parsePage(item.to, item.label, html));
  }
  return entries;
}

/** Splits the rendered page (`main article`) into sections at every h2 / h3. */
export function parsePage(path: string, fallbackTitle: string, html: string): SearchEntry[] {
  const article = new DOMParser().parseFromString(html, "text/html").querySelector("main article");
  if (!article) return [];

  let page = fallbackTitle;
  const sections: SearchEntry[] = [];
  let current: SearchEntry = { path, page, heading: page, id: "", text: "" };
  for (const node of Array.from(article.children)) {
    const tag = node.tagName;
    if (tag === "H1") {
      page = squash(node.textContent ?? "") || fallbackTitle;
      current.page = page;
      current.heading = page;
    } else if (tag === "H2" || tag === "H3") {
      sections.push(current);
      current = { path, page, heading: squash(node.textContent ?? ""), id: node.id, text: "" };
    } else {
      current.text += ` ${node.textContent ?? ""}`;
    }
  }
  sections.push(current);
  return sections
    .map((s) => ({ ...s, page, text: squash(s.text) }))
    .filter((s) => s.heading || s.text);
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Every word must appear (in the heading, the page title or the text). Headings count the most. */
export function searchDocs(entries: SearchEntry[], query: string, limit = 8): SearchResult[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return [];

  const results: SearchResult[] = [];
  for (const entry of entries) {
    const heading = entry.heading.toLowerCase();
    const page = entry.page.toLowerCase();
    const text = entry.text.toLowerCase();
    let score = 0;
    let matchedAll = true;
    for (const word of words) {
      const inHeading = heading.includes(word);
      const inPage = page.includes(word);
      const inText = text.includes(word);
      if (!inHeading && !inPage && !inText) {
        matchedAll = false;
        break;
      }
      if (inHeading) score += heading.startsWith(word) ? 14 : 10;
      if (inPage) score += 2;
      if (inText) score += 1 + Math.min(text.split(word).length - 1, 4) * 0.25;
    }
    if (!matchedAll) continue;
    if (words.length > 1 && heading.includes(words.join(" "))) score += 8;
    results.push({ entry, score, parts: snippet(entry, words) });
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

function snippet(entry: SearchEntry, words: string[]): SearchResult["parts"] {
  const lower = entry.text.toLowerCase();
  const at = words.map((w) => lower.indexOf(w)).filter((i) => i >= 0);
  if (!at.length)
    return [{ text: entry.text.slice(0, 120) + (entry.text.length > 120 ? "…" : ""), hit: false }];
  const first = Math.min(...at);
  const start = Math.max(0, first - 50);
  const end = Math.min(entry.text.length, first + 110);
  const piece = `${start > 0 ? "…" : ""}${entry.text.slice(start, end)}${end < entry.text.length ? "…" : ""}`;
  const pattern = new RegExp(`(${words.map(escapeRegExp).join("|")})`, "ig");
  return piece
    .split(pattern)
    .filter(Boolean)
    .map((part) => ({ text: part, hit: words.includes(part.toLowerCase()) }));
}
