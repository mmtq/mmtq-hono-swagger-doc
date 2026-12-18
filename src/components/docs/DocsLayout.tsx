import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Github, Package, Menu, X } from "lucide-react";
import { NAV } from "./nav";
import { SearchButton } from "./SearchDialog";

function useHeadings() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [items, setItems] = useState<{ id: string; text: string; level: number }[]>([]);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    let obs: IntersectionObserver | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    // The router changes the pathname before the new page has rendered, so the headings are
    // (re)read whenever the content of <main> changes, not only when the path does.
    const scan = () => {
      obs?.disconnect();
      const nodes = Array.from(document.querySelectorAll<HTMLElement>("main h2, main h3"));
      const next = nodes.map((n) => {
        if (!n.id)
          n.id = (n.textContent ?? "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
        return { id: n.id, text: n.textContent ?? "", level: n.tagName === "H2" ? 2 : 3 };
      });
      setItems((prev) =>
        prev.length === next.length &&
        prev.every((p, i) => p.id === next[i].id && p.text === next[i].text)
          ? prev
          : next,
      );
      setActive("");
      obs = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible[0]) setActive(visible[0].target.id);
        },
        { rootMargin: "-80px 0px -70% 0px", threshold: 0 },
      );
      nodes.forEach((n) => obs!.observe(n));
    };

    const schedule = () => {
      clearTimeout(timer);
      timer = setTimeout(scan, 50);
    };
    setItems([]);
    scan();
    const main = document.querySelector("main");
    const mutations = new MutationObserver(schedule);
    if (main) mutations.observe(main, { childList: true, subtree: true });
    return () => {
      clearTimeout(timer);
      mutations.disconnect();
      obs?.disconnect();
    };
  }, [pathname]);

  return { items, active };
}

export function DocsLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { items, active } = useHeadings();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  return (
    <div className="min-h-screen grid-bg">
      {/* Navbar */}
      <header className="glass sticky top-0 z-40">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="rounded-md p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link
              to="/"
              className="flex items-center gap-2 font-mono text-sm font-semibold text-white"
            >
              hono-swagger
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <SearchButton />
            <a
              href="https://www.npmjs.com/package/hono-swagger"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-sm text-zinc-400 transition hover:text-white"
            >
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">npm</span>
            </a>
            <a
              href="https://github.com/mmtq/mmtq-hono-swagger"
              target="_blank"
              rel="noreferrer"
              className="rounded-md p-2 text-zinc-400 transition hover:text-white"
              aria-label="GitHub"
            >
              <Github className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)_200px] lg:gap-10">
        {/* Left sidebar */}
        <aside
          className={`${mobileOpen ? "block" : "hidden"} fixed inset-x-0 top-14 z-30 max-h-[calc(100vh-3.5rem)] overflow-y-auto border-b border-white/10 bg-[#0a0a0a] p-6 lg:sticky lg:top-14 lg:block lg:max-h-[calc(100vh-3.5rem)] lg:border-none lg:bg-transparent lg:p-0 lg:pt-8`}
        >
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Documentation
          </div>
          <nav className="flex flex-col gap-1">
            {NAV.map((item) => {
              const isActive = pathname === item.to;
              return (
                <div key={item.to} className="flex flex-col gap-0.5">
                  <Link
                    to={item.to}
                    className={`group relative rounded-md px-3 py-1.5 text-sm transition ${
                      isActive
                        ? "bg-[color-mix(in_oklab,var(--accent-blue)_15%,transparent)] text-white shadow-[0_0_20px_-6px_color-mix(in_oklab,var(--accent-blue)_60%,transparent)]"
                        : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-r bg-gradient-to-b from-[#3b82f6] to-[#8b5cf6] shadow-[0_0_10px_#3b82f6]" />
                    )}
                    {item.label}
                  </Link>
                  {item.children && (
                    <div className="ml-4 flex flex-col gap-0.5 border-l border-white/10 pl-2">
                      {item.children.map((child) => {
                        const childActive = isActive && active === child.hash;
                        return (
                          <Link
                            key={child.hash}
                            to={item.to}
                            hash={child.hash}
                            className={`rounded-md px-2.5 py-1 text-[13px] transition ${
                              childActive
                                ? "text-white"
                                : "text-zinc-500 hover:bg-white/[0.04] hover:text-zinc-200"
                            }`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
        </aside>

        {/* Main */}
        <main className="min-w-0 py-10 lg:py-14">
          <article className="prose-invert max-w-none">{children}</article>
          <div className="mt-16 border-t border-white/5 pt-8 text-sm text-zinc-500">
            Built with ❤️ for the Hono community. Unofficial project, not affiliated with or
            endorsed by Hono.
          </div>
        </main>

        {/* Right TOC */}
        <aside className="hidden lg:sticky lg:top-14 lg:block lg:max-h-[calc(100vh-3.5rem)] lg:overflow-y-auto lg:pt-14">
          {items.length > 0 && (
            <>
              <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                On this page
              </div>
              <ul className="flex flex-col gap-1.5 text-sm">
                {items.map((h) => (
                  <li key={h.id} className={h.level === 3 ? "pl-3" : ""}>
                    <a
                      href={`#${h.id}`}
                      className={`block border-l py-0.5 pl-3 transition ${
                        active === h.id
                          ? "border-[#3b82f6] text-white"
                          : "border-white/5 text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

export function H1({ children }: { children: ReactNode }) {
  return <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">{children}</h1>;
}
export function H2({ children }: { children: ReactNode }) {
  const id = String(children)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return (
    <h2 id={id} className="mt-12 mb-4 scroll-mt-24 text-2xl font-semibold">
      {children}
    </h2>
  );
}
export function H3({ children }: { children: ReactNode }) {
  const id = String(children)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return (
    <h3 id={id} className="mt-8 mb-3 scroll-mt-24 text-xl font-semibold">
      {children}
    </h3>
  );
}
export function Lead({ children }: { children: ReactNode }) {
  return <p className="text-lg leading-relaxed text-zinc-400">{children}</p>;
}
export function P({ children }: { children: ReactNode }) {
  return <p className="my-4">{children}</p>;
}
