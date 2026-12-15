import ProductCard from "./ProductCard";
import type { ProductSummary } from "../../wix/storefront/types";

/** A fixed list of product tiles (home page sections). The shop and category pages use ShopView. */
export default function ProductGrid({ products }: { products: ProductSummary[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} p={p} sizes="(min-width: 1024px) 22vw, 50vw" />
      ))}
    </div>
  );
}
