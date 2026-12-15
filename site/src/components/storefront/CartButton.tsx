// Header cart button with a live count badge that bumps when the count changes.
// Opens the CartDrawer (mounted once per page).
import { useEffect, useRef, useState } from "react";
import { useCart } from "../../hooks/storefront/useCart";

export default function CartButton() {
  const { itemCount, openCart, cart } = useCart();
  const [bump, setBump] = useState(false);
  const prev = useRef(itemCount);

  useEffect(() => {
    if (itemCount > prev.current) {
      setBump(true);
      const t = window.setTimeout(() => setBump(false), 600);
      prev.current = itemCount;
      return () => window.clearTimeout(t);
    }
    prev.current = itemCount;
  }, [itemCount]);

  return (
    <button
      type="button"
      aria-label={`Cart, ${itemCount} items`}
      onClick={openCart}
      className="group relative inline-flex h-11 items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 text-foreground transition-colors hover:bg-secondary"
    >
      <span className={`relative inline-flex ${bump ? "cart-bump" : ""}`}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9" cy="20" r="1.4" />
          <circle cx="18" cy="20" r="1.4" />
          <path d="M2.5 3.5h2.6l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2l1.6-7.3H6.1" />
        </svg>
        {itemCount > 0 && (
          <span className="absolute -right-2 -top-2 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-accent px-1 text-[10.5px] font-bold text-accent-foreground ring-2 ring-background">
            {itemCount > 99 ? "99+" : itemCount}
          </span>
        )}
      </span>
      <span className="hidden flex-col items-start leading-tight xl:flex">
        <span className="text-[11px] font-medium text-muted-foreground">Your cart</span>
        <span className="text-[13px] font-bold">{itemCount > 0 && cart?.subtotal ? cart.subtotal : "Empty"}</span>
      </span>
    </button>
  );
}
