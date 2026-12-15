import type React from "react";
import { useShop } from "../../hooks/storefront/useShop";
import FilterPanel from "./FilterPanel";
import ProductCard from "./ProductCard";
import type { Category, ProductSummary } from "../../wix/storefront/types";

const GRID = "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4";

function bySiblingOrder(a: Category, b: Category) {
  return a.index - b.index || a.name.localeCompare(b.name);
}

export default function ShopView(props: {
  initialProducts?: ProductSummary[];
  initialCategories?: Category[];
  initialCategoryId?: string | null;
}) {
  const shop = useShop(props);
  const { products, categories, activeCategoryId, loading, error, retry, hasActiveFilters, clearFilters, hasMore, loadMore, loadingMore } = shop;

  // The category row: top-level departments on /shop; on a category page its children
  // (with "Shop all" = itself), else its siblings.
  const scopeId = props.initialCategoryId ?? null;
  const scope = scopeId ? categories.find((c) => c.id === scopeId) ?? null : null;
  const hidden = new Set(["new-arrivals", "best-sellers"]);
  let rowParent: Category | null = null;
  let row: Category[];
  if (!scope) {
    row = categories.filter((c) => c.parentId === null && !hidden.has(c.slug));
  } else {
    const children = categories.filter((c) => c.parentId === scope.id);
    if (children.length) {
      rowParent = scope;
      row = children;
    } else {
      rowParent = scope.parentId ? categories.find((c) => c.id === scope.parentId) ?? null : null;
      row = categories.filter((c) => c.parentId === scope.parentId && !hidden.has(c.slug));
    }
  }
  row = [...row].sort(bySiblingOrder);

  const chip = (active: boolean) =>
    `shrink-0 rounded-[var(--radius-control)] border px-3.5 py-2 text-sm font-medium no-underline transition-colors ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground hover:border-accent hover:text-accent"
    }`;

  return (
    <div>
      {row.length > 1 && (
        <nav aria-label="Departments" className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 pb-1">
          <a href={rowParent ? `/category/${rowParent.slug}` : "/shop"} className={chip(rowParent ? activeCategoryId === rowParent.id : !scope)}>
            {rowParent ? `All ${rowParent.name}` : "All equipment"}
          </a>
          {row.map((c) => (
            <a key={c.id} href={`/category/${c.slug}`} aria-current={activeCategoryId === c.id ? "page" : undefined} className={chip(activeCategoryId === c.id)}>
              {c.name}
            </a>
          ))}
        </nav>
      )}

      <FilterPanel shop={shop}>
        {error ? (
          <div role="alert" className="rounded-lg border border-border bg-secondary p-8 text-center">
            <p className="font-semibold">We couldn't load the equipment list.</p>
            <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
            <button type="button" onClick={retry} className="mt-4 rounded-[var(--radius-control)] bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
              Try again
            </button>
          </div>
        ) : products === null ? (
          <div className={GRID} aria-busy="true" aria-label="Loading products">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border p-3">
                <div className="aspect-square animate-pulse rounded-[var(--radius-md)] bg-secondary" />
                <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-secondary" />
                <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-secondary" />
                <div className="mt-4 h-10 animate-pulse rounded bg-secondary" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          hasActiveFilters ? (
            <div className="rounded-lg border border-dashed border-border p-10 text-center">
              <p className="font-semibold">No equipment matches these filters.</p>
              <p className="mt-1 text-sm text-muted-foreground">Try a wider price range or fewer options.</p>
              <button type="button" onClick={clearFilters} className="mt-4 rounded-[var(--radius-control)] border border-border px-4 py-2 text-sm font-semibold hover:border-accent hover:text-accent">
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-10 text-center">
              <p className="font-semibold">There is no equipment listed here yet.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Browse <a href="/shop" className="text-accent underline">all equipment</a> or <a href="/contact" className="text-accent underline">ask our team</a> about what you need.
              </p>
            </div>
          )
        ) : (
          <>
            <div className={`${GRID} transition-opacity ${loading ? "opacity-50" : ""}`} aria-busy={loading || undefined}>
              {products.map((p, i) => (
                <div key={p.id} className="animate-in flex [&>*]:w-full" style={{ "--d": `${(i % 12) * 45}ms` } as React.CSSProperties}>
                  <ProductCard p={p} />
                </div>
              ))}
            </div>
            {hasMore && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="rounded-[var(--radius-control)] border border-primary px-6 py-3 text-sm font-semibold text-foreground hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
                >
                  {loadingMore ? "Loading…" : "Load more equipment"}
                </button>
              </div>
            )}
          </>
        )}
      </FilterPanel>
    </div>
  );
}
