// "Added to cart" notice: slides in after a successful add with the line's photo, name, quantity and
// the cart subtotal, plus View cart / Checkout. Closes itself after a few seconds, or on Escape.
// Mount once per page (client:only), beside the CartDrawer.
import { useEffect, useState } from "react";
import { useCart } from "../../hooks/storefront/useCart";

const SHOW_MS = 6000;

export default function AddedToast() {
  const { lastAdded, cart, dismissAdded, openCart, checkout, busy, itemCount } = useCart();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!lastAdded) return;
    setLeaving(false);
    const t1 = window.setTimeout(() => setLeaving(true), SHOW_MS - 300);
    const t2 = window.setTimeout(() => dismissAdded(), SHOW_MS);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismissAdded();
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      document.removeEventListener("keydown", onKey);
    };
  }, [lastAdded?.at]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!lastAdded) return null;
  const { line, added } = lastAdded;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`toast-panel fixed inset-x-3 bottom-3 z-[60] sm:inset-x-auto sm:bottom-auto sm:right-5 sm:top-24 sm:w-[24rem] ${leaving ? "toast-out" : "toast-in"}`}
    >
      <div className="overflow-hidden rounded-lg border border-border bg-background shadow-[0_24px_60px_-20px_rgb(15_23_42/0.45)]">
        <div className="flex items-center justify-between gap-3 bg-success px-4 py-2.5 text-sm font-semibold text-white">
          <span className="flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="check-draw">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            Added to your cart
          </span>
          <button type="button" aria-label="Close" onClick={dismissAdded} className="text-lg leading-none opacity-80 hover:opacity-100">×</button>
        </div>
        <div className="flex gap-3 p-4">
          {line.imageUrl ? (
            <img src={line.imageUrl} alt="" className="h-16 w-16 shrink-0 rounded-[var(--radius-md)] border border-border bg-white object-contain p-1" />
          ) : (
            <div aria-hidden="true" className="h-16 w-16 shrink-0 rounded-[var(--radius-md)] bg-secondary" />
          )}
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-semibold leading-snug">{line.productName}</p>
            {line.descriptionLines.length > 0 && <p className="mt-0.5 text-xs text-muted-foreground">{line.descriptionLines.join(" · ")}</p>}
            <p className="mt-1 text-sm text-muted-foreground">
              {added > 1 ? `${added} added · ` : ""}Qty in cart: {line.quantity} · <span className="font-semibold text-foreground">{line.linePrice}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-border bg-secondary px-4 py-2.5 text-sm">
          <span className="text-muted-foreground">Cart ({itemCount}){cart?.subtotal ? ` · ${cart.subtotal}` : ""}</span>
          <span className="font-medium text-success">Free delivery</span>
        </div>
        <div className="grid grid-cols-2 gap-2 p-3">
          <button
            type="button"
            onClick={openCart}
            className="rounded-[var(--radius-control)] border border-border py-2.5 text-sm font-semibold transition-colors hover:border-foreground"
          >
            View cart
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => checkout().catch(() => openCart())}
            className="rounded-[var(--radius-control)] bg-accent py-2.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-[hsl(18_88%_36%)] disabled:opacity-60"
          >
            {busy ? "One moment…" : "Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
