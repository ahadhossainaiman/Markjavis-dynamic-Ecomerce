// Turns a product's plain description HTML into a designed layout: an overview lead, key-figure tiles
// (capacity, power, weight, size…), a feature checklist and a specification table. Text is only
// re-arranged, never changed. When a description has no recognisable structure it renders as-is.

type Block = { kind: "para"; text: string } | { kind: "spec"; k: string; v: string } | { kind: "head"; text: string } | { kind: "feature"; text: string };

const ENT: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", deg: "°", bull: "•", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", times: "×" };
function decode(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}
const clean = (html: string) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

export function parseDescription(html: string): Block[] {
  const chunks = html
    .replace(/<br\s*\/?>/gi, "\n")
    .split(/<\/(?:p|li|h[1-6]|div)>|\n/i)
    .map(clean)
    .filter(Boolean);
  const out: Block[] = [];
  let inList = false; // after a heading like "FEATURES", short lines are list items
  for (const raw of chunks) {
    const text = raw.replace(/^\u00c2\s*/, "");
    if (/^[–—\-✓✔*]\s*/.test(text) && text.length > 2) {
      out.push({ kind: "feature", text: text.replace(/^[–—\-✓✔*]\s*/, "") });
      continue;
    }
    const named = text.replace(/:$/, "").match(/^(key features|features|benefits|highlights|what'?s included|included|includes|in the box|specifications?|specs|technical (?:data|details|specifications)|product specifications|product details)$/i);
    if (named) {
      out.push({ kind: "head", text: named[1] });
      inList = !/spec|technical|details/i.test(named[1]);
      continue;
    }
    // "FEATURES: • a • b" or "• a • b"
    if (text.includes("•")) {
      const [lead, ...items] = text.split("•").map((x) => x.trim());
      if (lead) {
        const head = lead.replace(/:$/, "");
        if (head.length < 40 && !/[.!?]$/.test(head)) out.push({ kind: "head", text: head });
        else out.push({ kind: "para", text: lead });
      }
      for (const it of items) if (it) out.push({ kind: "feature", text: it.replace(/[;.]$/, "") });
      inList = true;
      continue;
    }
    const m = text.match(/^([^:]{2,42}):\s*(.+)$/);
    if (m && text.length <= 180 && !/[.!?]\s/.test(m[1])) {
      out.push({ kind: "spec", k: m[1].trim(), v: m[2].trim() });
      inList = false;
      continue;
    }
    if (text.length <= 40 && /^[A-Z0-9 &/\-–()]+:?$/.test(text) && /[A-Z]/.test(text)) {
      out.push({ kind: "head", text: text.replace(/:$/, "") });
      inList = true;
      continue;
    }
    if (inList && text.length <= 160 && !/\.\s+[A-Z]/.test(text)) {
      out.push({ kind: "feature", text: text.replace(/[;.]$/, "") });
      continue;
    }
    if (text.length <= 90 && !/[.!?]$/.test(text) && out.length && out[out.length - 1].kind === "feature") {
      out.push({ kind: "feature", text });
      continue;
    }
    out.push({ kind: "para", text });
  }
  return out;
}

const ICON: { re: RegExp; d: string }[] = [
  { re: /capacity|output|per hour|throughput|production|eggs?\b|litre|liter|volume|\blt\b/i, d: "M4 18a8 8 0 1 1 16 0M12 18l4-6M6.5 13.5l-1-.6M17.5 13.5l1-.6M12 10V9" },
  { re: /power|volt|watt|\bkw\b|phase|amp|electric|energy|battery/i, d: "M13 2L4 14h7l-1 8 9-12h-7z" },
  { re: /weight|mass|\bkg\b/i, d: "M6 8h12l2 12H4zM9 8a3 3 0 0 1 6 0" },
  { re: /dimension|size|width|height|depth|length|\bmm\b|\bcm\b/i, d: "M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2" },
  { re: /temp|°c|cool|freez|heat/i, d: "M14 14.8V4a2 2 0 0 0-4 0v10.8a4 4 0 1 0 4 0zM12 9v7" },
  { re: /speed|rpm|motor/i, d: "M12 3a9 9 0 1 0 9 9M12 12l6-6M21 3l-3 3" },
  { re: /material|steel|stainless|body/i, d: "M4 6l8-3 8 3v12l-8 3-8-3zM4 6l8 3 8-3M12 9v12" },
  { re: /warranty|guarantee/i, d: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" },
  { re: /deliver|shipping/i, d: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" },
  { re: /return|refund/i, d: "M9 14l-4-4 4-4M5 10h9a5 5 0 0 1 0 10h-3" },
];
const iconFor = (k: string) => ICON.find((i) => i.re.test(k))?.d ?? "M12 8h.01M11 12h1v5h1M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z";

function Svg({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/** Description tab: overview, key figures, features and the specification table. */
export function DescriptionLayout({ html, name }: { html: string; name: string }) {
  const blocks = parseDescription(html);
  // Descriptions often repeat the same "Label: value" line; keep the first of each label.
  const seenSpec = new Set<string>();
  const specs = blocks
    .filter((b): b is Extract<Block, { kind: "spec" }> => b.kind === "spec")
    .filter((b) => {
      const key = b.k.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (seenSpec.has(key)) return false;
      seenSpec.add(key);
      return true;
    });
  const features = blocks.filter((b): b is Extract<Block, { kind: "feature" }> => b.kind === "feature");
  const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const paras = blocks.filter((b): b is Extract<Block, { kind: "para" }> => b.kind === "para").filter((p) => norm(p.text) !== norm(name));

  if (specs.length + features.length < 2) {
    if (!paras.length) return <div className="prose-pes max-w-4xl text-[16px] text-foreground/90" dangerouslySetInnerHTML={{ __html: html }} />;
    // Plain text descriptions: a designed overview card with a lead paragraph.
    return (
      <section className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h3 className="flex items-center gap-3 text-xl font-bold"><span className="h-6 w-1.5 rounded-full bg-accent" aria-hidden="true" />Overview</h3>
          <div className="mt-4 space-y-3">
            {paras.map((p, i) => (
              <p key={i} className={i === 0 ? "text-[17px] leading-relaxed text-foreground" : "leading-relaxed text-foreground/80"}>{p.text}</p>
            ))}
            {specs.map((s, i) => <p key={"s" + i} className="leading-relaxed text-foreground/80"><strong className="text-foreground">{s.k}:</strong> {s.v}</p>)}
            {features.map((f, i) => <p key={"f" + i} className="leading-relaxed text-foreground/80">{f.text}</p>)}
          </div>
        </div>
        <aside className="grid-texture self-start rounded-lg bg-primary p-6 text-primary-foreground">
          <p className="eyebrow !text-accent-light">Need more detail?</p>
          <p className="mt-2 text-lg font-bold">Ask our team about specs, sizing or alternatives.</p>
          <div className="mt-5 flex flex-col gap-2">
            <a href="tel:+27530040498" className="btn btn-accent justify-center">Call 053 004 0498</a>
            <a href={`mailto:sales@primeequipsolutions.co.za?subject=${encodeURIComponent(`Question about ${name}`)}`} className="btn btn-ghost-light justify-center">Email a question</a>
          </div>
        </aside>
      </section>
    );
  }
  const KEY = /capacity|output|power|volt|watt|\bkw\b|weight|dimension|size|temp|speed|grades?|accuracy|motor/i;
  const highlights = specs.filter((s) => KEY.test(s.k) && s.v.length <= 48).slice(0, 4);
  const fallbackHighlights = highlights.length >= 2 ? highlights : specs.filter((s) => s.v.length <= 40).slice(0, 4);

  return (
    <div className="space-y-10">
      {fallbackHighlights.length >= 2 && (
        <div className={`grid grid-cols-2 gap-3 ${fallbackHighlights.length >= 4 ? "lg:grid-cols-4" : fallbackHighlights.length === 3 ? "lg:grid-cols-3" : ""}`}>
          {fallbackHighlights.map((s, i) => (
            <div key={s.k + i} style={{ animationDelay: `${i * 80}ms` }} className="animate-in lift group relative overflow-hidden rounded-lg border border-border bg-background p-4 sm:p-5">
              <span className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-accent-soft transition-transform duration-500 group-hover:scale-150" aria-hidden="true" />
              <span className="relative flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] bg-accent text-accent-foreground shadow-[0_8px_18px_-8px_hsl(21_90%_42%/0.8)]">
                <Svg d={iconFor(s.k)} />
              </span>
              <p className="relative mt-4 text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground">{s.k}</p>
              <p className="relative mt-1 break-words font-[family-name:var(--font-display)] text-[15px] font-extrabold leading-snug sm:text-lg">{s.v}</p>
            </div>
          ))}
        </div>
      )}

      <div className={`grid gap-10 ${specs.length ? "lg:grid-cols-[1.15fr_1fr]" : ""}`}>
        <div className="space-y-8">
          {paras.length > 0 && (
            <section>
              <h3 className="flex items-center gap-3 text-xl font-bold">
                <span className="h-6 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Overview
              </h3>
              <div className="mt-4 space-y-3">
                {paras.map((p, i) => (
                  <p key={i} className={i === 0 ? "text-[17px] leading-relaxed text-foreground" : "leading-relaxed text-foreground/80"}>{p.text}</p>
                ))}
              </div>
            </section>
          )}

          {features.length > 0 && (
            <section>
              <h3 className="flex items-center gap-3 text-xl font-bold">
                <span className="h-6 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                Key features
              </h3>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {features.map((f, i) => (
                  <li key={i} style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }} className="animate-in flex items-start gap-3 rounded-[var(--radius-md)] border border-border bg-secondary/60 p-3 text-[15px] leading-snug transition-colors hover:border-accent/40 hover:bg-accent-soft">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success text-white">
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {specs.length > 0 && (
          <section className="lg:sticky lg:top-36 lg:self-start">
            <div className="overflow-hidden rounded-lg border border-border bg-background shadow-[0_18px_40px_-30px_rgb(15_23_42/0.5)]">
              <div className="grid-texture flex items-center gap-3 bg-primary px-5 py-4 text-primary-foreground">
                <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-white/10 text-accent-light"><Svg d="M9 4h6M8 4h8v16H8zM11 9h5M11 13h5M11 17h3" size={20} /></span>
                <div>
                  <h3 className="text-base font-bold">Specifications</h3>
                  <p className="text-xs text-primary-foreground/70">{specs.length} technical detail{specs.length === 1 ? "" : "s"}</p>
                </div>
              </div>
              <dl className="divide-y divide-border text-[14.5px]">
                {specs.map((s, i) => (
                  <div key={s.k + i} className={`grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] gap-4 px-5 py-3 transition-colors hover:bg-accent-soft ${i % 2 ? "bg-secondary/50" : ""}`}>
                    <dt className="flex items-start gap-2 text-muted-foreground">
                      <span className="mt-0.5 text-accent/70"><Svg d={iconFor(s.k)} size={15} /></span>
                      {s.k}
                    </dt>
                    <dd className="font-semibold text-foreground">{s.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

/** Other tabs (delivery, warranty, returns…): "Label: text" lines become icon cards. */
export function InfoLayout({ html }: { html: string }) {
  const blocks = parseDescription(html);
  const specs = blocks.filter((b): b is Extract<Block, { kind: "spec" }> => b.kind === "spec");
  if (specs.length < 2 || specs.length !== blocks.length) {
    return <div className="prose-pes max-w-4xl text-[16px] text-foreground/90" dangerouslySetInnerHTML={{ __html: html }} />;
  }
  const links: Record<string, string> = { delivery: "/delivery", warranty: "/warranty", returns: "/returns" };
  return (
    <div className={`grid gap-4 ${specs.length >= 3 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
      {specs.map((s, i) => {
        const href = links[s.k.toLowerCase()];
        return (
          <div key={s.k + i} style={{ animationDelay: `${i * 90}ms` }} className="animate-in lift flex flex-col rounded-lg border border-border bg-background p-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent"><Svg d={iconFor(s.k)} size={24} /></span>
            <h4 className="mt-4 font-[family-name:var(--font-display)] text-lg font-bold">{s.k}</h4>
            <p className="mt-1.5 flex-1 text-[15px] leading-relaxed text-foreground/80">{s.v}</p>
            {href && <a href={href} className="mt-4 text-sm font-semibold text-accent">Read the full policy →</a>}
          </div>
        );
      })}
    </div>
  );
}
