import QuickAdd from "./QuickAdd";
import { imgAttrs } from "../../wix/media";
import type { ProductSummary } from "../../wix/storefront/types";

function PriceLine({ p }: { p: ProductSummary }) {
  if (p.fromPrice) return <p className="text-[17px] font-bold text-foreground">From {p.price}</p>;
  if (p.price !== p.maxPrice) {
    return (
      <p className="text-[17px] font-bold text-foreground">
        {p.price} – {p.maxPrice}
      </p>
    );
  }
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-[17px] font-bold text-foreground">
      <span>{p.price}</span>
      {p.compareAtPrice && (
        <span className="text-sm font-normal text-muted-foreground">
          <span className="sr-only">Was </span>
          <s>{p.compareAtPrice}</s>
        </span>
      )}
    </p>
  );
}

export default function ProductCard({ p, sizes = "(min-width: 1280px) 20vw, (min-width: 768px) 30vw, 50vw" }: { p: ProductSummary; sizes?: string }) {
  const img = imgAttrs(p.imageUrl, sizes);
  const hover = p.hoverImageUrl ? imgAttrs(p.hoverImageUrl, sizes) : null;
  const soldOut = p.availability === "OUT_OF_STOCK" && !p.preorder;
  return (
    <div className="lift group relative flex flex-col rounded-lg border border-border bg-background p-3">
      <a href={`/products/${p.slug}`} className="flex min-w-0 flex-col no-underline">
        <div className="relative aspect-square overflow-hidden rounded-[var(--radius-md)] bg-[radial-gradient(circle_at_50%_55%,white_55%,hsl(216_22%_96%))]">
          {p.imageUrl ? (
            <>
              <img {...img} alt={p.name} className="absolute inset-0 h-full w-full object-contain p-2 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]" />
              {hover && <img {...hover} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full bg-white object-contain p-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />}
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-secondary text-sm text-muted-foreground">No image available</div>
          )}
          {p.ribbons.length > 0 && (
            <div className="absolute left-2 top-2 flex flex-wrap gap-1">
              {p.ribbons.map((r) => (
                <span key={r} className="rounded-[var(--radius-sm)] bg-accent px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-accent-foreground shadow-sm">
                  {r}
                </span>
              ))}
            </div>
          )}
        </div>
        <h3 className="mt-3 min-w-0 break-words font-[family-name:var(--font-sans)] text-[15px] font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">{p.name}</h3>
        <div className="mt-1.5">
          <PriceLine p={p} />
          {p.pricePerUnit && <p className="text-xs text-muted-foreground">{p.pricePerUnit}</p>}
          {p.discountNames.length > 0 && <p className="text-xs font-medium text-accent">{p.discountNames.join(" · ")}</p>}
        </div>
        {!soldOut && (
          <p className="mt-1 text-xs font-medium text-success">{p.preorder ? "Available to pre-order" : "In stock · Free delivery"}</p>
        )}
        {p.swatches.length > 0 ? (
          <div className="mt-2 flex gap-1" aria-label={p.optionsSummary || "Colours"}>
            {p.swatches.slice(0, 6).map((c) => (
              <span key={c} className="h-3.5 w-3.5 rounded-full border border-border" style={{ backgroundColor: c }} />
            ))}
          </div>
        ) : (
          p.optionsSummary && <p className="mt-1 text-xs text-muted-foreground">{p.optionsSummary}</p>
        )}
      </a>
      <QuickAdd product={p} />
    </div>
  );
}
