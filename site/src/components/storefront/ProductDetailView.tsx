import { useEffect, useRef, useState } from "react";
import type React from "react";
import { useProductDetail, type UseProductDetail } from "../../hooks/storefront/useProductDetail";
import OptionPicker from "./OptionPicker";
import ProductCard from "./ProductCard";
import { DescriptionLayout, InfoLayout } from "./ProductDescription";
import { imgAttrs } from "../../wix/media";
import { searchCatalog } from "../../wix/storefront/catalog";
import type { ProductDetail, ProductSummary } from "../../wix/storefront/types";

const PHONE = "053 004 0498";
const PHONE_HREF = "+27530040498";
const EMAIL = "sales@primeequipsolutions.co.za";
const RECENT_KEY = "pes-recently-viewed";

type Recent = { slug: string; name: string; price: string; imageUrl: string };

function Icon({ d, className = "text-accent" }: { d: string; className?: string }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d={d} />
    </svg>
  );
}
const ICONS = {
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  shield: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5",
  ret: "M9 14l-4-4 4-4M5 10h9a5 5 0 0 1 0 10h-3",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2",
  mail: "M4 6h16v12H4zM4 7l8 6 8-6",
  share: "M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
};

/** "Thu 11 Dec – Mon 15 Dec": 2 to 4 business days from today. */
function deliveryWindow(): string {
  const add = (n: number) => {
    const d = new Date();
    let left = n;
    while (left > 0) {
      d.setDate(d.getDate() + 1);
      if (d.getDay() !== 0 && d.getDay() !== 6) left--;
    }
    return d.toLocaleDateString("en-ZA", { weekday: "short", day: "numeric", month: "short" });
  };
  return `${add(2)} – ${add(4)}`;
}

function parseAmount(s: string | null): number | null {
  if (!s) return null;
  const n = Number(s.replace(/[^\d,.-]/g, "").replace(/,(\d{2})$/, ".$1").replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/* ---------------- Gallery with hover zoom, arrows, swipe and full-screen viewer ---------------- */
function Gallery({ images, name, activeFromOption }: { images: string[]; name: string; activeFromOption: string | null }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [lightbox, setLightbox] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = images.length;

  useEffect(() => {
    if (!activeFromOption) return;
    const k = images.indexOf(activeFromOption);
    if (k >= 0) setI(k);
  }, [activeFromOption, images]);

  useEffect(() => {
    if (!lightbox) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") setI((x) => (x + 1) % n);
      if (e.key === "ArrowLeft") setI((x) => (x - 1 + n) % n);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [lightbox, n]);

  if (!n) {
    return <div className="flex aspect-square w-full items-center justify-center rounded-lg border border-border bg-secondary text-muted-foreground">No image available</div>;
  }
  const main = images[Math.min(i, n - 1)];
  const step = (d: number) => setI((x) => (x + d + n) % n);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
    touchX.current = null;
  };
  const arrow = "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-xl shadow-md backdrop-blur transition-all hover:bg-background hover:shadow-lg";

  return (
    <div>
      <div
        className="group relative flex aspect-square max-h-[48vh] w-full items-center justify-center overflow-hidden rounded-lg border border-border bg-[radial-gradient(circle_at_50%_55%,white_60%,hsl(216_22%_96%))] md:max-h-[56vh] lg:max-h-none"
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={onTouchEnd}
      >
        <button
          type="button"
          aria-label="Open full-screen image"
          onClick={() => setLightbox(true)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
          }}
          onMouseLeave={() => setZoom(null)}
          className="h-full w-full cursor-zoom-in"
        >
          <img
            key={main}
            {...imgAttrs(main, "(min-width: 768px) 50vw, 100vw")}
            loading="eager"
            alt={`${name}${n > 1 ? ` – image ${i + 1} of ${n}` : ""}`}
            className="lightbox-in h-full w-full object-contain p-6 transition-transform duration-200 ease-out"
            style={zoom ? { transform: "scale(2)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
          />
        </button>
        {n > 1 && (
          <>
            <button type="button" aria-label="Previous image" onClick={() => step(-1)} className={`${arrow} left-3 md:opacity-0 md:group-hover:opacity-100`}>‹</button>
            <button type="button" aria-label="Next image" onClick={() => step(1)} className={`${arrow} right-3 md:opacity-0 md:group-hover:opacity-100`}>›</button>
            <span className="absolute bottom-3 left-3 rounded-full bg-foreground/75 px-2.5 py-1 text-xs font-semibold text-background">{i + 1} / {n}</span>
          </>
        )}
        <span className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1.5 rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm transition-opacity group-hover:opacity-0 md:flex">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5M11 8v6M8 11h6" /></svg>
          Hover to zoom · click to enlarge
        </span>
      </div>

      {n > 1 && (
        <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((g, k) => (
            <button
              key={g + k}
              type="button"
              onClick={() => setI(k)}
              aria-label={`Show image ${k + 1}`}
              aria-pressed={k === i}
              className={`h-20 w-20 shrink-0 overflow-hidden rounded-[var(--radius-md)] border-2 bg-white transition-all ${k === i ? "border-accent shadow-md" : "border-border opacity-70 hover:border-muted-foreground hover:opacity-100"}`}
            >
              <img {...imgAttrs(g, "80px")} alt="" className="h-full w-full object-contain p-1" />
            </button>
          ))}
        </div>
      )}

      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label={`${name} images`} className="drawer-fade fixed inset-0 z-[80] flex flex-col bg-[hsl(220_20%_8%/0.94)] text-white" onClick={() => setLightbox(false)}>
          <div className="flex items-center justify-between px-5 py-4 text-sm">
            <span className="line-clamp-1 pr-4 font-medium">{name}</span>
            <span className="flex items-center gap-4">
              {n > 1 && <span className="tabular-nums text-white/70">{i + 1} / {n}</span>}
              <button type="button" aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full text-2xl hover:bg-white/10">×</button>
            </span>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4" onTouchStart={(e) => (touchX.current = e.touches[0].clientX)} onTouchEnd={onTouchEnd}>
            <img key={main} {...imgAttrs(main, "100vw")} alt={name} className="lightbox-in max-h-full max-w-full rounded-md bg-white object-contain p-4" onClick={(e) => e.stopPropagation()} />
            {n > 1 && (
              <>
                <button type="button" aria-label="Previous image" onClick={(e) => { e.stopPropagation(); step(-1); }} className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-2xl hover:bg-white/20">‹</button>
                <button type="button" aria-label="Next image" onClick={(e) => { e.stopPropagation(); step(1); }} className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-2xl hover:bg-white/20">›</button>
              </>
            )}
          </div>
          {n > 1 && (
            <div className="no-scrollbar flex justify-center gap-2 overflow-x-auto px-4 pb-5" onClick={(e) => e.stopPropagation()}>
              {images.map((g, k) => (
                <button key={g + k} type="button" onClick={() => setI(k)} aria-label={`Show image ${k + 1}`} className={`h-14 w-14 shrink-0 overflow-hidden rounded border-2 bg-white ${k === i ? "border-accent-light" : "border-transparent opacity-60 hover:opacity-100"}`}>
                  <img {...imgAttrs(g, "56px")} alt="" className="h-full w-full object-contain p-0.5" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------- Stock line ---------------- */
function StockLine({ d }: { d: UseProductDetail }) {
  const p = d.product!;
  const soldOut = p.availability === "OUT_OF_STOCK" && !p.preorder && !d.isPreorder;
  if (soldOut) return <span className="inline-flex items-center gap-2 text-sm font-semibold text-destructive"><span className="h-2 w-2 rounded-full bg-destructive" />Out of stock</span>;
  if (d.isPreorder || p.preorder) return <span className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><span className="h-2 w-2 rounded-full bg-accent" />Available to pre-order</span>;
  return (
    <span className="inline-flex items-center gap-2 text-sm font-semibold text-success">
      <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" /><span className="relative inline-flex h-2 w-2 rounded-full bg-success" /></span>
      In stock{d.remaining !== null && d.remaining > 0 && d.remaining <= 10 ? ` · only ${d.remaining} left` : ""}
    </span>
  );
}

/* ---------------- Tabs: description and info sections ---------------- */
function DetailTabs({ p }: { p: ProductDetail }) {
  const tabs = [
    ...(p.descriptionHtml ? [{ title: "Description", html: p.descriptionHtml, main: true }] : []),
    ...p.infoSections.map((s) => ({ title: s.title, html: s.html, main: false })),
  ];
  const [t, setT] = useState(0);
  if (!tabs.length) return null;
  return (
    <section className="mt-16">
      <div role="tablist" aria-label="Product information" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map((tab, k) => (
          <button
            key={tab.title + k}
            role="tab"
            type="button"
            id={`tab-${k}`}
            aria-selected={t === k}
            aria-controls={`panel-${k}`}
            onClick={() => setT(k)}
            className={`relative shrink-0 px-5 py-3.5 text-[15px] font-semibold transition-colors ${t === k ? "text-accent" : "text-muted-foreground hover:text-foreground"}`}
          >
            {tab.title}
            <span className={`absolute inset-x-3 bottom-0 h-0.5 origin-left bg-accent transition-transform duration-300 ${t === k ? "scale-x-100" : "scale-x-0"}`} />
          </button>
        ))}
      </div>
      {tabs.map((tab, k) => (
        <div
          key={tab.title + k}
          role="tabpanel"
          id={`panel-${k}`}
          aria-labelledby={`tab-${k}`}
          hidden={t !== k}
          className="search-pop py-8"
        >
          {tab.main ? <DescriptionLayout html={tab.html} name={p.name} /> : <InfoLayout html={tab.html} />}
        </div>
      ))}
    </section>
  );
}

/* ---------------- Related products row ---------------- */
function Related({ p }: { p: ProductDetail }) {
  const [items, setItems] = useState<ProductSummary[] | null>(null);
  const last = p.breadcrumbs.length ? p.breadcrumbs[p.breadcrumbs.length - 1] : null;
  const catId = last?.id ?? p.categoryIds[0] ?? null;
  const rowRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!catId) {
      setItems([]);
      return;
    }
    let live = true;
    searchCatalog({ categoryId: catId, limit: 13 })
      .then((r) => live && setItems(r.products.filter((x) => x.id !== p.id).slice(0, 12)))
      .catch(() => live && setItems([]));
    return () => {
      live = false;
    };
  }, [catId, p.id]);
  if (!items || !items.length) return null;
  const scroll = (dir: number) => rowRef.current?.scrollBy({ left: dir * rowRef.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">You may also need</p>
          <h2 className="mt-1 text-2xl font-bold md:text-3xl">More from {last ? last.name : "this department"}</h2>
        </div>
        <div className="flex items-center gap-2">
          {last && <a href={`/category/${last.slug}`} className="mr-2 text-sm font-semibold text-accent">View all →</a>}
          <button type="button" aria-label="Scroll left" onClick={() => scroll(-1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-lg transition-colors hover:border-foreground">‹</button>
          <button type="button" aria-label="Scroll right" onClick={() => scroll(1)} className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-lg transition-colors hover:border-foreground">›</button>
        </div>
      </div>
      <div ref={rowRef} className="no-scrollbar -mx-1 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-4 pt-1">
        {items.map((x) => (
          <div key={x.id} className="flex w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] [&>*]:w-full">
            <ProductCard p={x} sizes="(min-width: 1024px) 22vw, 46vw" />
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Recently viewed (this browser only) ---------------- */
function RecentlyViewed({ p }: { p: ProductDetail }) {
  const [list, setList] = useState<Recent[]>([]);
  useEffect(() => {
    try {
      const prev: Recent[] = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      setList(prev.filter((r) => r.slug !== p.slug).slice(0, 6));
      const next = [{ slug: p.slug, name: p.name, price: p.price, imageUrl: p.imageUrl }, ...prev.filter((r) => r.slug !== p.slug)].slice(0, 12);
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      /* storage off */
    }
  }, [p.slug, p.name, p.price, p.imageUrl]);
  if (!list.length) return null;
  return (
    <section className="mt-14 border-t border-border pt-10">
      <h2 className="text-xl font-bold">Recently viewed</h2>
      <div className="no-scrollbar mt-5 flex gap-3 overflow-x-auto pb-2">
        {list.map((r) => (
          <a key={r.slug} href={`/products/${encodeURIComponent(r.slug)}`} className="lift group flex w-44 shrink-0 flex-col rounded-lg border border-border bg-background p-2.5 no-underline">
            <span className="aspect-square overflow-hidden rounded-[var(--radius-md)] bg-white">
              {r.imageUrl && <img {...imgAttrs(r.imageUrl, "176px")} alt="" className="h-full w-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-105" />}
            </span>
            <span className="mt-2 line-clamp-2 text-[13px] font-medium leading-snug group-hover:text-accent">{r.name}</span>
            <span className="mt-1 text-sm font-bold">{r.price}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Sticky buy bar (appears once the main button scrolls away) ---------------- */
function StickyBar({ d, anchor }: { d: UseProductDetail; anchor: React.RefObject<HTMLDivElement | null> }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, [anchor]);
  const p = d.product!;
  return (
    <div className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 shadow-[0_-12px_30px_-18px_rgb(15_23_42/0.4)] backdrop-blur transition-transform duration-300 ${show ? "translate-y-0" : "translate-y-full"}`} aria-hidden={!show}>
      <div className="container-x flex items-center gap-3 py-3">
        {p.imageUrl && <img {...imgAttrs(p.imageUrl, "48px")} alt="" className="hidden h-12 w-12 rounded border border-border bg-white object-contain p-0.5 sm:block" />}
        <div className="min-w-0 flex-1">
          <p className="hidden truncate text-sm font-semibold sm:block">{p.name}</p>
          <p className="font-[family-name:var(--font-display)] text-lg font-extrabold leading-tight">{d.price}</p>
        </div>
        <button
          type="button"
          tabIndex={show ? 0 : -1}
          disabled={d.adding || (!d.canAdd && !d.blockedReason)}
          onClick={() => {
            if (d.canAdd) d.add().catch(() => {});
            else anchor.current?.scrollIntoView({ behavior: "smooth", block: "center" });
          }}
          className="btn btn-accent shrink-0 px-6 py-3 disabled:opacity-50"
        >
          {d.adding ? "Adding…" : d.canAdd ? (d.isPreorder ? "Pre-order" : "Add to cart") : d.blockedReason ? "Choose options" : "Unavailable"}
        </button>
      </div>
    </div>
  );
}

export default function ProductDetailView(props: { initial?: ProductDetail | null; slug?: string }) {
  const d = useProductDetail(props);
  const buyRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [when, setWhen] = useState("");
  useEffect(() => setWhen(deliveryWindow()), []);

  if (d.notFound) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-3xl font-bold">This product isn't available</h1>
        <p className="mt-3 text-muted-foreground">It may have been removed or renamed.</p>
        <a href="/shop" className="btn btn-accent mt-6">Browse all equipment</a>
      </div>
    );
  }
  if (!d.product) {
    return (
      <div className="container-x grid gap-8 py-10 lg:grid-cols-2" aria-busy="true">
        <div className="aspect-square animate-pulse rounded-lg bg-secondary" />
        <div className="space-y-4">
          <div className="h-8 w-3/4 animate-pulse rounded bg-secondary" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-secondary" />
          <div className="h-12 animate-pulse rounded bg-secondary" />
        </div>
      </div>
    );
  }

  const p = d.product;
  const sku = d.variant?.sku ?? p.variants.find((v) => v.sku)?.sku ?? null;
  const now = parseAmount(d.price);
  const was = parseAmount(d.compareAtPrice);
  const savePct = now && was && was > now ? Math.round((1 - now / was) * 100) : null;
  const quoteHref = `mailto:${EMAIL}?subject=${encodeURIComponent(`Quote request: ${p.name}${sku ? ` (${sku})` : ""}`)}&body=${encodeURIComponent(
    `Hi Afrimax team,\n\nPlease send me a quote for:\n${p.name}${sku ? `\nSKU: ${sku}` : ""}\nQuantity: \nDelivery town: \n\nThank you.`,
  )}`;
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: p.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      /* cancelled */
    }
  };

  return (
    <div className="container-x pb-12 pt-5">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li><a href="/" className="no-underline hover:text-accent">Home</a></li>
          {p.breadcrumbs.length > 0 ? (
            p.breadcrumbs.map((b) => (
              <li key={b.id} className="flex items-center gap-2">
                <span aria-hidden="true">›</span>
                <a href={`/category/${b.slug}`} className="no-underline hover:text-accent">{b.name}</a>
              </li>
            ))
          ) : (
            <li className="flex items-center gap-2"><span aria-hidden="true">›</span><a href="/shop" className="no-underline hover:text-accent">Shop</a></li>
          )}
          <li className="flex min-w-0 items-center gap-2"><span aria-hidden="true">›</span><span className="line-clamp-1 text-foreground">{p.name}</span></li>
        </ol>
      </nav>

      <div className="lg:grid lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)] lg:gap-12 xl:gap-16">
        <div className="animate-in lg:sticky lg:top-36 lg:self-start">
          <Gallery images={p.gallery} name={p.name} activeFromOption={d.imageUrl} />
        </div>

        <div className="animate-in mt-7 lg:mt-0" style={{ "--d": "120ms" } as React.CSSProperties}>
          <div className="flex flex-wrap items-center gap-2">
            {p.ribbons.map((r) => (
              <span key={r} className="rounded-[var(--radius-sm)] bg-accent px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-foreground">{r}</span>
            ))}
            {savePct && <span className="rounded-[var(--radius-sm)] bg-destructive px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-white">Save {savePct}%</span>}
          </div>
          <h1 className="mt-3 break-words text-2xl font-extrabold leading-tight md:text-[34px]">{p.name}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <StockLine d={d} />
            {sku && <span>SKU: <span className="font-medium text-foreground">{sku}</span></span>}
            <button type="button" onClick={share} className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-accent">
              <Icon d={ICONS.share} className="h-4 w-4 text-current" />
              {copied ? "Link copied" : "Share"}
            </button>
          </div>

          <div className="mt-6 rounded-lg border border-border bg-background p-5 shadow-[0_18px_40px_-30px_rgb(15_23_42/0.5)] md:p-6">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <p className="font-[family-name:var(--font-display)] text-[34px] font-extrabold leading-none text-foreground">{d.price}</p>
              {d.compareAtPrice && <p className="text-lg text-muted-foreground"><span className="sr-only">Was </span><s>{d.compareAtPrice}</s></p>}
              {d.pricePerUnit && <p className="text-sm text-muted-foreground">{d.pricePerUnit}</p>}
            </div>
            {p.discountNames.length > 0 && <p className="mt-1.5 text-sm font-semibold text-accent">{p.discountNames.join(" · ")}</p>}
            <p className="mt-2 text-sm text-muted-foreground">Price in South African Rand · <span className="font-semibold text-success">Free delivery included</span></p>

            <div className="mt-5" ref={buyRef}>
              <OptionPicker detail={d} showQuantity />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <a href={quoteHref} className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border px-3 py-3 text-sm font-semibold no-underline transition-colors hover:border-accent hover:text-accent">
                <Icon d={ICONS.mail} className="h-[18px] w-[18px] text-current" /> Request a quote
              </a>
              <a href={`tel:${PHONE_HREF}`} className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-control)] border border-border px-3 py-3 text-sm font-semibold no-underline transition-colors hover:border-accent hover:text-accent">
                <Icon d={ICONS.phone} className="h-[18px] w-[18px] text-current" /> Call us
              </a>
            </div>

            {when && (
              <div className="mt-5 flex items-start gap-3 rounded-[var(--radius-md)] bg-accent-soft p-3.5 text-sm">
                <Icon d={ICONS.truck} />
                <p><span className="font-semibold">Free delivery:</span> order today for estimated delivery <span className="font-semibold">{when}</span>.</p>
              </div>
            )}
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <Icon d={ICONS.lock} className="h-4 w-4 text-success" /> Secure checkout · Questions? Call {PHONE}
            </p>
          </div>

          <ul className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { i: ICONS.truck, t: "Free delivery", b: "2 to 4 days, nationwide", h: "/delivery" },
              { i: ICONS.shield, t: "Warranty", b: "Confirmed on your invoice", h: "/warranty" },
              { i: ICONS.ret, t: "14-day returns", b: "Under our conditions", h: "/returns" },
            ].map((x) => (
              <li key={x.t}>
                <a href={x.h} className="lift flex h-full items-start gap-3 rounded-lg border border-border p-3.5 no-underline">
                  <Icon d={x.i} />
                  <span><span className="block text-sm font-bold">{x.t}</span><span className="block text-xs text-muted-foreground">{x.b}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <DetailTabs p={p} />
      <Related p={p} />
      <RecentlyViewed p={p} />
      <StickyBar d={d} anchor={buyRef} />
    </div>
  );
}
