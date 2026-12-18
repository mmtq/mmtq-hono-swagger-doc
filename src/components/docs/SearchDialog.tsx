import { useEffect, useMemo, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { CornerDownLeft, FileText, Hash, Search } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Command as CommandPrimitive } from "cmdk";
import { loadSearchIndex, searchDocs, type SearchEntry } from "@/lib/docs-search";
import { NAV } from "./nav";

export function SearchButton() {
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(false);

  useEffect(() => {
    setMac(/mac|iphone|ipad/i.test(navigator.platform));
    const onKey = (e: KeyboardEvent) => {
      const typing =
        /input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? "") ||
        (e.target as HTMLElement)?.isContentEditable;
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        onMouseEnter={() => void loadSearchIndex().catch(() => {})}
        onFocus={() => void loadSearchIndex().catch(() => {})}
        className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-sm text-zinc-400 transition hover:border-white/20 hover:text-white sm:w-56 sm:justify-between"
        aria-label="Search the docs"
      >
        <span className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          <span className="hidden sm:inline">Search docs…</span>
        </span>
        <kbd className="hidden rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 sm:inline">
          {mac ? "⌘K" : "Ctrl K"}
        </kbd>
      </button>
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  );
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    loadSearchIndex().then(
      (e) => live && setEntries(e),
      () => live && setFailed(true),
    );
    return () => {
      live = false;
    };
  }, []);

  const results = useMemo(() => (entries ? searchDocs(entries, query) : []), [entries, query]);

  const go = (path: string, id: string) => {
    onClose();
    void router.navigate({ to: path as never, hash: id || undefined } as never);
  };

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="top-[20%] translate-y-0 gap-0 overflow-hidden border-white/10 bg-[#0d0d0f] p-0 text-zinc-200 sm:max-w-xl [&>button]:text-zinc-500">
        <DialogTitle className="sr-only">Search the docs</DialogTitle>
        <DialogDescription className="sr-only">
          Type to search every page of the documentation.
        </DialogDescription>
        <Command shouldFilter={false} className="bg-transparent" loop>
          <div
            className="flex items-center gap-2 border-b border-white/10 px-4"
            cmdk-input-wrapper=""
          >
            <Search className="h-4 w-4 shrink-0 text-zinc-500" />
            <CommandPrimitive.Input
              autoFocus
              value={query}
              onValueChange={setQuery}
              placeholder="Search the docs…"
              className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-zinc-600"
            />
          </div>
          <CommandList className="max-h-[min(60vh,420px)] p-2">
            {failed && (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">
                Search could not be loaded.
              </div>
            )}
            {!failed && !entries && (
              <div className="px-3 py-8 text-center text-sm text-zinc-500">Indexing the docs…</div>
            )}
            {entries && query.trim() && (
              <CommandEmpty className="px-3 py-8 text-center text-sm text-zinc-500">
                No results for “{query.trim()}”.
              </CommandEmpty>
            )}
            {entries && !query.trim() && (
              <CommandGroup
                heading="Pages"
                className="[&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-zinc-600"
              >
                {NAV.map((item) => (
                  <CommandItem
                    key={item.to}
                    value={item.to}
                    onSelect={() => go(item.to, "")}
                    className="gap-3 rounded-md px-3 py-2 data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-white"
                  >
                    <FileText className="h-4 w-4 text-zinc-500" />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            {results.map(({ entry, parts }) => (
              <CommandItem
                key={`${entry.path}#${entry.id}`}
                value={`${entry.path}#${entry.id}`}
                onSelect={() => go(entry.path, entry.id)}
                className="flex-col items-stretch gap-1 rounded-md px-3 py-2.5 data-[selected=true]:bg-white/[0.06] data-[selected=true]:text-white"
              >
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  {entry.id ? (
                    <Hash className="h-3.5 w-3.5 text-[#60a5fa]" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 text-[#60a5fa]" />
                  )}
                  <span>{entry.heading}</span>
                  {entry.id && (
                    <span className="text-xs font-normal text-zinc-500">{entry.page}</span>
                  )}
                </div>
                {parts.some((p) => p.text.trim()) && (
                  <p className="line-clamp-2 text-xs leading-relaxed text-zinc-500">
                    {parts.map((p, i) =>
                      p.hit ? (
                        <mark key={i} className="rounded-sm bg-[#3b82f6]/25 px-0.5 text-[#93c5fd]">
                          {p.text}
                        </mark>
                      ) : (
                        <span key={i}>{p.text}</span>
                      ),
                    )}
                  </p>
                )}
              </CommandItem>
            ))}
          </CommandList>
          <div className="flex items-center justify-between border-t border-white/10 px-4 py-2 text-[11px] text-zinc-600">
            <span>↑ ↓ to move</span>
            <span className="flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" /> to open · Esc to close
            </span>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
