// Phone search: a search icon in the header that opens a full-screen instant search.
import { useEffect, useState } from "react";
import LiveSearch from "./LiveSearch";

export default function MobileSearch() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Search"
        onClick={() => setOpen(true)}
        className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)] text-foreground transition-colors hover:bg-secondary"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
        </svg>
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label="Search" className="search-sheet fixed inset-0 z-[70] overflow-y-auto bg-background">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <p className="flex-1 font-[family-name:var(--font-display)] text-lg font-bold">Search</p>
            <button type="button" aria-label="Close search" onClick={() => setOpen(false)} className="flex h-10 w-10 items-center justify-center rounded-full text-2xl text-muted-foreground hover:bg-secondary">×</button>
          </div>
          <div className="p-4">
            <LiveSearch variant="overlay" autoFocus />
          </div>
        </div>
      )}
    </>
  );
}
