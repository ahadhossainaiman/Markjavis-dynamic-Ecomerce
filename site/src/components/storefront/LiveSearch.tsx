// Instant search: results appear while typing (products with photo and price, plus matching
// departments), with keyboard control (↑ ↓ Enter Esc), recent searches, popular searches, and a
// "see all results" link to the full shop search (with sorting and filters). The form still posts to
// /shop?q= without JavaScript.
import type React from "react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { fetchCategories, searchCatalog } from "../../wix/storefront/catalog";
import { imgAttrs } from "../../wix/media";
import type { Category, ProductSummary } from "../../wix/storefront/types";

const RECENT_KEY = "pes-recent-searches";
const POPULAR = ["Fryer", "Fridge", "Slicer", "Mixer", "Ice machine", "Vacuum packer", "Inverter", "Plucker"];
const HIDDEN_CATS = new Set(["new-arrivals", "best-sellers", "all-products"]);

let categoriesPromise: Promise<Category[]> | null = null;
const loadCategories = () => (categoriesPromise ??= fetchCategories().catch(() => []));

function readRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]").slice(0, 6);
  } catch {
    return [];
  }
}
function saveRecent(q: string) {
  try {
    const list = [q, ...readRecent().filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    /* private mode */
  }
}

function Highlight({ text, q }: { text: string; q: string }) {
  const words = q.trim().split(/\s+/).filter((w) => w.length > 1).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return <>{text}</>;
  const parts = text.split(new RegExp(`(${words.join("|")})`, "ig"));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? <mark key={i} className="rounded-[2px] bg-accent-soft px-0.5 text-accent">{part}</mark> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

type Item = { kind: "product"; p: ProductSummary } | { kind: "category"; c: Category } | { kind: "query"; q: string } | { kind: "all"; q: string };

export default function LiveSearch({ variant = "header", autoFocus = false }: { variant?: "header" | "hero" | "overlay"; autoFocus?: boolean }) {
  const id = useId();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<ProductSummary[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [fallbackWord, setFallbackWord] = useState<string | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reqId = useRef(0);

  useEffect(() => {
    setRecent(readRecent());
    if (autoFocus) inputRef.current?.focus();
    // On the results page the header box shows what was searched.
    if (variant === "header" && window.location.pathname === "/shop") {
      const current = new URLSearchParams(window.location.search).get("q");
      if (current) setQ(current);
    }
  }, [autoFocus, variant]);

  // Close when clicking elsewhere.
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  // Debounced search. If a multi-word phrase finds nothing, retry with its most specific word.
  useEffect(() => {
    const term = q.trim();
    setActive(-1);
    if (term.length < 2) {
      setProducts([]);
      setTotal(null);
      setFallbackWord(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const mine = ++reqId.current;
    const t = window.setTimeout(async () => {
      try {
        loadCategories().then((all) => {
          if (mine !== reqId.current) return;
          const words = term.toLowerCase().split(/\s+/);
          setCats(all.filter((c) => !HIDDEN_CATS.has(c.slug) && words.every((w) => c.name.toLowerCase().includes(w))).slice(0, 4));
        });
        let res = await searchCatalog({ search: term.slice(0, 100), limit: 6 });
        let fb: string | null = null;
        if (!res.products.length && term.includes(" ")) {
          const word = term.split(/\s+/).sort((a, b) => b.length - a.length)[0];
          if (word.length > 2) {
            res = await searchCatalog({ search: word, limit: 6 });
            if (res.products.length) fb = word;
          }
        }
        if (mine !== reqId.current) return;
        setProducts(res.products);
        setTotal(res.total);
        setFallbackWord(fb);
      } catch {
        if (mine === reqId.current) setProducts([]);
      } finally {
        if (mine === reqId.current) setLoading(false);
      }
    }, 220);
    return () => window.clearTimeout(t);
  }, [q]);

  const term = q.trim();
  const items: Item[] = useMemo(() => {
    if (term.length < 2) return [...recent.map((r) => ({ kind: "query" as const, q: r })), ...POPULAR.map((p) => ({ kind: "query" as const, q: p }))];
    return [
      ...cats.map((c) => ({ kind: "category" as const, c })),
      ...products.map((p) => ({ kind: "product" as const, p })),
      { kind: "all" as const, q: fallbackWord ?? term },
    ];
  }, [term, recent, cats, products, fallbackWord]);

  const hrefOf = (it: Item) =>
    it.kind === "product" ? `/products/${encodeURIComponent(it.p.slug)}` : it.kind === "category" ? `/category/${it.c.slug}` : `/shop?q=${encodeURIComponent(it.q)}`;

  const go = (it: Item) => {
    if (it.kind === "query" || it.kind === "all") saveRecent(it.q);
    else if (term) saveRecent(term);
    window.location.href = hrefOf(it);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(-1, a - 1));
    } else if (e.key === "Enter" && active >= 0 && items[active]) {
      e.preventDefault();
      go(items[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const big = variant !== "header";
  const listId = `${id}-list`;
  const showPanel = open && (term.length >= 2 || items.length > 0);
  let idx = -1;
  const optProps = (it: Item) => {
    idx++;
    const i = idx;
    return {
      id: `${id}-opt-${i}`,
      role: "option",
      "aria-selected": active === i,
      onMouseEnter: () => setActive(i),
      onMouseDown: (e: React.MouseEvent) => {
        e.preventDefault();
        go(it);
      },
      className: `flex w-full cursor-pointer items-center gap-3 px-4 text-left no-underline transition-colors ${active === i ? "bg-accent-soft" : "hover:bg-secondary"}`,
    };
  };

  return (
    <form
      ref={wrapRef}
      action="/shop"
      method="get"
      role="search"
      className="relative w-full"
      onSubmit={(e) => {
        if (term) saveRecent(term);
        else e.preventDefault();
      }}
    >
      <label htmlFor={`${id}-input`} className="sr-only">Search equipment</label>
      <div className={`group flex items-center overflow-hidden border bg-background transition-[border-color,box-shadow] duration-200 focus-within:border-accent focus-within:shadow-[0_0_0_4px_hsl(21_90%_42%/0.14)] ${big ? "h-14 rounded-lg border-transparent shadow-xl" : "h-11 rounded-[var(--radius-control)] border-border bg-secondary focus-within:bg-background"}`}>
        <svg className="ml-4 shrink-0 text-muted-foreground" width={big ? 22 : 18} height={big ? 22 : 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          id={`${id}-input`}
          name="q"
          type="search"
          autoComplete="off"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setRecent(readRecent());
            setOpen(true);
            loadCategories();
          }}
          onKeyDown={onKeyDown}
          placeholder={big ? "Search 1,600+ products: fryers, fridges, slicers, inverters…" : "Search equipment, brands or models"}
          role="combobox"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
          className={`h-full min-w-0 flex-1 bg-transparent px-3 text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden ${big ? "text-[16px]" : "text-[15px]"}`}
        />
        {loading && <span className="mr-2 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-accent border-r-transparent" aria-hidden="true" />}
        {q && !loading && (
          <button type="button" aria-label="Clear search" onClick={() => { setQ(""); inputRef.current?.focus(); }} className="mr-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg text-muted-foreground hover:bg-secondary">×</button>
        )}
        <button type="submit" className={`h-full shrink-0 bg-accent font-semibold text-accent-foreground transition-colors hover:bg-[hsl(18_88%_36%)] ${big ? "px-7 text-base" : "px-5 text-sm"}`}>
          Search
        </button>
      </div>

      {showPanel && (
        <div
          id={listId}
          role="listbox"
          className={`search-pop absolute left-0 right-0 z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-background py-2 text-foreground shadow-[0_24px_60px_-20px_rgb(15_23_42/0.4)] ${variant === "overlay" ? "static mt-4 max-h-none border-0 shadow-none" : ""}`}
        >
          {term.length < 2 ? (
            <>
              {recent.length > 0 && (
                <>
                  <p className="flex items-center justify-between px-4 pb-1 pt-2 text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">
                    Recent searches
                    <button type="button" onMouseDown={(e) => { e.preventDefault(); localStorage.removeItem(RECENT_KEY); setRecent([]); }} className="font-medium normal-case tracking-normal text-accent">Clear</button>
                  </p>
                  {recent.map((r) => (
                    <div key={`r-${r}`} {...optProps({ kind: "query", q: r })}>
                      <span className="flex py-2.5 text-[15px]"><span className="mr-3 text-muted-foreground" aria-hidden="true">↺</span>{r}</span>
                    </div>
                  ))}
                </>
              )}
              <p className="px-4 pb-2 pt-3 text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">Popular searches</p>
              <div className="flex flex-wrap gap-2 px-4 pb-3">
                {POPULAR.map((p) => {
                  const props = optProps({ kind: "query", q: p });
                  return (
                    <span key={p} {...props} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm transition-colors ${props["aria-selected"] ? "border-accent bg-accent-soft text-accent" : "border-border hover:border-accent hover:text-accent"}`}>
                      {p}
                    </span>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {cats.length > 0 && (
                <>
                  <p className="px-4 pb-1 pt-2 text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">Departments</p>
                  {cats.map((c) => (
                    <div key={c.id} {...optProps({ kind: "category", c })}>
                      <span className="flex items-center gap-3 py-2.5 text-[15px]">
                        <span className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-secondary text-accent" aria-hidden="true">▦</span>
                        <span><Highlight text={c.name} q={term} /></span>
                      </span>
                    </div>
                  ))}
                </>
              )}
              <p className="px-4 pb-1 pt-3 text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">
                {fallbackWord ? <>No exact match. Showing results for “{fallbackWord}”</> : "Products"}
              </p>
              {!loading && products.length === 0 && (
                <div className="px-4 py-6 text-center">
                  <p className="font-semibold">No products match “{term}”</p>
                  <p className="mt-1 text-sm text-muted-foreground">Try a shorter word, like “fryer” or “fridge”, or call us on 053 004 0498.</p>
                </div>
              )}
              {loading && products.length === 0 &&
                [0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3 px-4 py-2">
                    <div className="h-12 w-12 animate-pulse rounded bg-secondary" />
                    <div className="flex-1 space-y-2"><div className="h-3 w-3/4 animate-pulse rounded bg-secondary" /><div className="h-3 w-1/4 animate-pulse rounded bg-secondary" /></div>
                  </div>
                ))}
              {products.map((p) => (
                <div key={p.id} {...optProps({ kind: "product", p })}>
                  <span className="flex w-full items-center gap-3 py-2">
                    <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[var(--radius-sm)] border border-border bg-white">
                      {p.imageUrl && <img {...imgAttrs(p.imageUrl, "48px")} alt="" className="h-full w-full object-contain p-0.5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-1 text-[14.5px] font-medium"><Highlight text={p.name} q={fallbackWord ?? term} /></span>
                      <span className="text-[13px] text-muted-foreground">{p.availability === "OUT_OF_STOCK" && !p.preorder ? "Out of stock" : "In stock · Free delivery"}</span>
                    </span>
                    <span className="shrink-0 text-sm font-bold">{p.fromPrice ? `From ${p.price}` : p.price}</span>
                  </span>
                </div>
              ))}
              {products.length > 0 && (
                <div {...optProps({ kind: "all", q: fallbackWord ?? term })}>
                  <span className="flex w-full items-center justify-between border-t border-border py-3 text-sm font-semibold text-accent">
                    <span>See all {total !== null ? `${total} ` : ""}results for “{fallbackWord ?? term}”</span>
                    <span aria-hidden="true">→</span>
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </form>
  );
}
