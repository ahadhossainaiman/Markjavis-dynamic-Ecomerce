// Slide-over cart with quantity stepper (capped at the stock left), remove, struck line prices
// on discounted lines, per-line availability, a coupon field, a note to the merchant, the totals
// breakdown from the cart estimate (subtotal, named discounts, fees, taxes when prices exclude
// them, the total before shipping), and Wix-hosted checkout. Mount ONCE per page, as-is; opens via
// useCart().openCart() / CartButton. Styled from the @theme tokens.
import { useEffect, useRef, useState } from "react";
import { useCart } from "../../hooks/storefront/useCart";
import type { CartLine } from "../../wix/storefront/types";

// Wix's line statuses in buyer words; IN_STOCK says nothing.
function lineStatusCopy(line: CartLine): string | null {
  switch (line.status) {
    case "IN_STOCK": return null;
    case "PARTIALLY_IN_STOCK": return line.availableQuantity !== null ? `Only ${line.availableQuantity} available — lower the quantity` : "Only part of this quantity is available";
    case "REMOVED_FROM_CATALOG": return "No longer sold";
    case "OUT_OF_STOCK": return "Out of stock";
    default: return "No longer available at this quantity";
  }
}

export default function CartDrawer() {
  const { cart, open, closeCart, busy, error, updateQuantity, removeLine, applyCoupon, removeCoupon, setNote, checkout } = useCart();
  const [code, setCode] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [note, setNoteDraft] = useState<string | null>(null); // null = not edited: show the cart's

  // The overlay contract, done here rather than assumed from CSS: Escape closes (the backdrop
  // click is pointer-only), the page behind stops scrolling, focus moves into the panel on open
  // and returns to whatever opened it on close. Hooks run before the early return below.
  const panelRef = useRef<HTMLElement>(null);
  // closeCart is a new function on every render: keep it in a ref so this effect runs only when the
  // drawer opens or closes. Re-running it on each keystroke pulled focus out of the note and promo fields.
  const closeRef = useRef(closeCart);
  closeRef.current = closeCart;
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open]);

  if (!open) return null;
  const lines = cart?.lines ?? [];
  const row = "flex justify-between gap-3 text-sm";
  const iconBtn = "flex h-8 w-8 items-center justify-center text-base transition-colors hover:bg-secondary disabled:opacity-40";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="drawer-fade absolute inset-0 bg-foreground/45 backdrop-blur-[2px]" onClick={closeCart} aria-hidden="true" />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Cart"
        className="drawer-slide relative flex h-full w-full max-w-[28rem] flex-col bg-background text-foreground shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-5">
          <div>
            <p className="font-[family-name:var(--font-display)] text-xl font-bold">Your cart</p>
            <p className="text-sm text-muted-foreground">{cart && cart.itemCount > 0 ? `${cart.itemCount} item${cart.itemCount === 1 ? "" : "s"}` : "No items yet"}</p>
          </div>
          <button
            type="button"
            aria-label="Close cart"
            onClick={closeCart}
            className="flex h-10 w-10 items-center justify-center rounded-full text-2xl leading-none text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            ×
          </button>
        </div>

        {lines.length > 0 && (
          <div className="flex items-center gap-2.5 bg-accent-soft px-6 py-2.5 text-sm text-accent">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" /></svg>
            <span><strong>Free delivery</strong> across South Africa is included.</span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {lines.length === 0 && (
            <div className="flex flex-col items-center py-16 text-center">
              <span className="flex h-20 w-20 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2.5 3.5h2.6l2.4 11.2a1.6 1.6 0 0 0 1.6 1.3h8.6a1.6 1.6 0 0 0 1.6-1.2l1.6-7.3H6.1" /></svg>
              </span>
              <p className="mt-5 font-[family-name:var(--font-display)] text-lg font-bold">Your cart is empty</p>
              <p className="mt-1 text-sm text-muted-foreground">Browse 1,600+ products with free delivery.</p>
              <a href="/shop" className="btn btn-accent mt-6">Shop all equipment</a>
              <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
                {[["Cooking", "cooking-equipment"], ["Refrigeration", "refrigeration"], ["Food prep", "food-preparation"], ["Poultry", "poultry-equipment"]].map(([n, s]) => (
                  <a key={s} href={`/category/${s}`} className="rounded-full border border-border px-3 py-1.5 no-underline transition-colors hover:border-accent hover:text-accent">{n}</a>
                ))}
              </div>
            </div>
          )}
          <ul className="divide-y divide-border">
            {lines.map((line) => {
              const status = lineStatusCopy(line);
              const atMax = line.availableQuantity !== null && line.quantity >= line.availableQuantity;
              return (
                <li className="cart-line flex gap-4 py-4 first:pt-0" key={line.lineItemId}>
                  {line.imageUrl ? (
                    <img src={line.imageUrl} alt="" loading="lazy" className="h-20 w-20 flex-shrink-0 rounded-[var(--radius-md)] border border-border bg-white object-contain p-1" />
                  ) : (
                    <div aria-hidden="true" className="h-20 w-20 flex-shrink-0 rounded-[var(--radius-md)] bg-secondary" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <p className="line-clamp-2 text-sm font-semibold leading-snug">{line.productName}</p>
                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold">{line.linePrice}</p>
                        {line.compareAtLinePrice && <p className="text-xs text-muted-foreground line-through">{line.compareAtLinePrice}</p>}
                      </div>
                    </div>
                    {line.descriptionLines.map((d) => (
                      <p className="mt-0.5 text-xs text-muted-foreground" key={d}>{d}</p>
                    ))}
                    {line.subscription && <p className="mt-0.5 text-xs text-muted-foreground">Subscription: {line.subscription}</p>}
                    {line.quantity > 1 && <p className="mt-0.5 text-xs text-muted-foreground">{line.unitPrice} each</p>}
                    {status && <p className="mt-1 text-xs font-medium text-destructive">{status}</p>}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center overflow-hidden rounded-[var(--radius-control)] border border-border">
                        <button type="button" aria-label="Decrease quantity" disabled={busy || line.quantity <= 1} onClick={() => updateQuantity(line.lineItemId, line.quantity - 1).catch(() => {})} className={iconBtn}>−</button>
                        <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{line.quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={busy || atMax} onClick={() => updateQuantity(line.lineItemId, line.quantity + 1).catch(() => {})} className={iconBtn}>+</button>
                      </div>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => removeLine(line.lineItemId).catch(() => {})}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-destructive disabled:opacity-40"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {lines.length > 0 && (
            <div className="mt-2 flex flex-col gap-4 border-t border-border pt-4">
              {cart?.coupon ? (
                <div className={row}>
                  <span className="text-muted-foreground">Code <span className="font-medium text-foreground">{cart.coupon.code}</span></span>
                  <button type="button" disabled={busy} onClick={() => removeCoupon().catch(() => {})} className="text-xs underline disabled:opacity-40">Remove</button>
                </div>
              ) : codeOpen ? (
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    applyCoupon(code).then(() => setCode("")).catch(() => {});
                  }}
                >
                  <label className="sr-only" htmlFor="cart-coupon">Promo code</label>
                  <input id="cart-coupon" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo code" autoFocus
                    className="min-w-0 flex-1 rounded-[var(--radius-control)] border border-border bg-background px-3 py-2 text-sm focus:border-accent focus:outline-none" />
                  <button type="submit" disabled={busy || !code.trim()} className="rounded-[var(--radius-control)] border border-foreground px-4 py-2 text-sm font-semibold disabled:opacity-40">Apply</button>
                </form>
              ) : (
                <button type="button" onClick={() => setCodeOpen(true)} className="self-start text-sm font-medium text-accent underline-offset-4 hover:underline">+ Add a promo code</button>
              )}

              <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Note to seller (optional)
                <textarea
                  rows={2}
                  placeholder="Delivery instructions, business name, VAT number…"
                  value={note ?? cart?.note ?? ""}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  onBlur={() => { if (note !== null) setNote(note).then(() => setNoteDraft(null)).catch(() => {}); }}
                  className="rounded-[var(--radius-control)] border border-border bg-background px-3 py-2 text-sm normal-case tracking-normal text-foreground focus:border-accent focus:outline-none"
                />
              </label>
            </div>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-border bg-secondary/60 px-6 py-5">
            <div className="mb-3 flex flex-col gap-1.5">
              {cart?.subtotal && (
                <div className={row}><span className="text-muted-foreground">Subtotal</span><span>{cart.subtotal}</span></div>
              )}
              {(cart?.discounts ?? []).map((d, i) => (
                <div className={row} key={`d${i}`}><span className="text-muted-foreground">{d.name || "Discount"}</span><span className="text-success">−{d.amount}</span></div>
              ))}
              {(cart?.fees ?? []).map((f, i) => (
                <div className={row} key={`f${i}`}><span className="text-muted-foreground">{f.name || "Fee"}</span><span>{f.amount}</span></div>
              ))}
              {!cart?.pricesIncludeTax && (cart?.taxes ?? []).map((t, i) => (
                <div className={row} key={`t${i}`}><span className="text-muted-foreground">{t.name || "Tax"}</span><span>{t.amount}</span></div>
              ))}
              <div className={row}><span className="text-muted-foreground">Delivery</span><span className="font-semibold text-success">Free</span></div>
              {cart?.total && (
                <div className={`${row} mt-1 border-t border-border pt-3 text-base`}>
                  <span className="font-bold">Total</span>
                  <strong className="font-[family-name:var(--font-display)] text-xl font-extrabold">{cart.total}</strong>
                </div>
              )}
            </div>
            {error && <p className="mb-3 rounded-[var(--radius-md)] bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">{error}</p>}
            <button
              type="button"
              disabled={busy}
              onClick={() => checkout().catch(() => {})}
              className="btn btn-accent shine w-full justify-center py-4 text-base disabled:opacity-60"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
              {busy ? "One moment…" : "Secure checkout"}
            </button>
            <button type="button" onClick={closeCart} className="mt-3 w-full text-center text-sm font-medium text-muted-foreground hover:text-foreground">
              Continue shopping
            </button>
            <p className="mt-3 text-center text-xs text-muted-foreground">
              {cart?.pricesIncludeTax ? "Prices include VAT. " : ""}Need help? Call <a href="tel:+27530040498" className="font-semibold text-foreground">053 004 0498</a>
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
