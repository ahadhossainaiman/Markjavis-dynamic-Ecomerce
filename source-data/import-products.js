// ExecuteWixAPI script used to import the catalog into Wix Stores (kept for reference / re-runs).
// Reads the import file from the live site, creates products in batches of 100 for [START, END).
// Product creation is effectively idempotent: an existing slug makes that item fail, not duplicate.
async () => {
  const START = __START__;
  const END = __END__;
  const t0 = Date.now();
  const data = await (await fetch("https://headless-smvuznhbgmh-cmsscaleup-140a.wix-site-host.com/pes-import-data-7f3k9.json")).json();
  const api = async (method, path, body) => (await wix.request({ scope: "site", method, url: "https://www.wixapis.com" + path, body })).data;
  const tree = { appNamespace: "@wix/stores", treeKey: null };
  const STORES_APP = "215238eb-22a5-4c36-9e7b-e7c08025e04e";
  const catBySlug = {};
  let cursor = null;
  for (let i = 0; i < 10; i++) {
    const q = await api("POST", "/categories/v1/categories/query", { treeReference: tree, query: { cursorPaging: { limit: 100, ...(cursor ? { cursor } : {}) } } });
    for (const c of q.categories || []) catBySlug[c.slug] = c.id;
    cursor = q.pagingMetadata && q.pagingMetadata.cursors && q.pagingMetadata.cursors.next;
    if (!cursor) break;
  }
  const special = {};
  for (const path of ["/new-arrivals", "/best-sellers"]) for (const s of data.categories[path].products || []) (special[s] = special[s] || []).push(path);
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const shortName = (n) => {
    if (n.length <= 80) return n;
    const cut = n.slice(0, 78);
    return cut.slice(0, cut.lastIndexOf(" ") > 50 ? cut.lastIndexOf(" ") : 78).replace(/[\s\-–,(]+$/, "") + "…";
  };
  const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const safeSlug = (s) => s.replace(/\./g, "-").replace(/-+/g, "-");
  const toBody = (p) => {
    const name = shortName(p.n);
    const paras = (p.d || "").split("\n").filter(Boolean);
    const html = (name !== p.n ? `<p><strong>${esc(p.n)}</strong></p>` : "") + paras.map((x) => `<p>${esc(x)}</p>`).join("");
    const info = [];
    if (p.sp && p.sp.length) info.push({ uniqueName: "specs-" + p.s.toLowerCase(), title: "Specifications", plainDescription: p.sp.map(([k, v]) => `<p><strong>${esc(k)}:</strong> ${esc(v)}</p>`).join("") });
    const w = p.w || "Standard warranty";
    info.push({
      uniqueName: "assurance-" + slugify(w + "-" + (p.dt || "")).slice(0, 80),
      title: "Delivery, warranty & returns",
      plainDescription: `<p><strong>Delivery:</strong> Free delivery. ${esc(p.dt || "")}</p><p><strong>Warranty:</strong> ${esc(w)}</p><p><strong>Returns:</strong> ${esc(p.r || "14-day returns")}</p>`
    });
    const sp = special[p.slug] || [];
    const ribbon = sp.includes("/best-sellers") ? "Best Seller" : sp.includes("/new-arrivals") ? "New Arrival" : null;
    return {
      name, slug: safeSlug(p.slug), productType: "PHYSICAL", physicalProperties: {}, visible: true, visibleInPos: true,
      plainDescription: html || `<p>${esc(p.n)}</p>`, infoSections: info,
      ...(p.b ? { brand: { name: String(p.b).slice(0, 50) } } : {}),
      ...(ribbon ? { ribbon: { name: ribbon } } : {}),
      variantsInfo: { variants: [{ visible: true, sku: p.s, physicalProperties: {}, price: { actualPrice: { amount: String(Number(p.p)) } }, inventoryItem: { inStock: true } }] }
    };
  };
  const totals = { created: 0, imagesOk: 0 };
  const failed = [];
  const errors = [];
  for (let b = START; b < END; b += 100) {
    const batch = data.products.slice(b, Math.min(b + 100, END));
    if (!batch.length) break;
    let created;
    try {
      created = await api("POST", "/stores/v3/bulk/products-with-inventory/create", { returnEntity: true, products: batch.map(toBody) });
    } catch (e) {
      errors.push({ batch: b, step: "create", error: String(e.message || e).slice(0, 300) });
      continue;
    }
    const made = [];
    for (const r of created.productResults.results) {
      const p = batch[r.itemMetadata.originalIndex];
      if (r.itemMetadata.success && r.item) made.push({ p, id: r.item.id, item: r.item });
      else failed.push({ slug: p.slug, error: JSON.stringify(r.itemMetadata.error).slice(0, 160) });
    }
    totals.created += made.length;
    if (made.length) {
      try {
        await api("POST", "/stores/v3/bulk/inventory-items/create", { inventoryItems: made.map((m) => ({ productId: m.id, variantId: m.item.variantsInfo.variants[0].id, inStock: true })) });
      } catch (e) {
        errors.push({ batch: b, step: "stock", error: String(e.message || e).slice(0, 160) });
      }
    }
    const byCat = {};
    for (const m of made) {
      for (const path of [...m.p.c, ...(special[m.p.slug] || [])]) {
        const id = catBySlug[path.replace(/^\//, "")];
        if (!id) { errors.push({ batch: b, step: "category", missing: path }); continue; }
        (byCat[id] = byCat[id] || []).push(m.id);
      }
    }
    await Promise.allSettled(Object.entries(byCat).map(async ([cid, ids]) => {
      try {
        await api("POST", `/categories/v1/bulk/categories/${cid}/add-items`, { treeReference: tree, items: ids.map((catalogItemId) => ({ catalogItemId, appId: STORES_APP })) });
      } catch (e) {
        errors.push({ batch: b, step: "category-add", cid, error: String(e.message || e).slice(0, 160) });
      }
    }));
    const withImgs = made.filter((m) => m.p.i && m.p.i.length);
    for (let i = 0; i < withImgs.length; i += 50) {
      const chunk = withImgs.slice(i, i + 50);
      try {
        const up = await api("POST", "/stores/v3/bulk/products/update", {
          returnEntity: false,
          products: chunk.map((m) => ({ product: { id: m.id, revision: m.item.revision, media: { itemsInfo: { items: m.p.i.slice(0, 50).map((url, k) => ({ url, altText: k ? `${m.p.n} - view ${k + 1}` : m.p.n })) } } } }))
        });
        for (const r of up.results) {
          if (r.itemMetadata.success) totals.imagesOk++;
          else failed.push({ slug: chunk[r.itemMetadata.originalIndex].p.slug, step: "image", error: JSON.stringify(r.itemMetadata.error).slice(0, 160) });
        }
      } catch (e) {
        errors.push({ batch: b, step: "images", error: String(e.message || e).slice(0, 200) });
      }
    }
  }
  return { range: [START, END], ...totals, failed: failed.slice(0, 15), failedCount: failed.length, errors: errors.slice(0, 15), ms: Date.now() - t0 };
}
