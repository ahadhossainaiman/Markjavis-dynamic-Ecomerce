"""Crawl primeequipsolutions.co.za from its sitemap and extract structured data.
Usage: python -I crawl.py <data_dir>
Writes <data_dir>/products.json, pages.json, errors.json and caches raw HTML in <data_dir>/html/.
"""
import sys, os, re, json, html, hashlib, time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

D = sys.argv[1]
os.makedirs(os.path.join(D, "html"), exist_ok=True)
BASE = "https://primeequipsolutions.co.za"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36"

sm = open(os.path.join(D, "sitemap.xml"), encoding="utf-8").read()
urls = [u.strip() for u in re.findall(r"<loc>([^<]+)</loc>", sm)]


def fetch(url):
    fn = os.path.join(D, "html", hashlib.md5(url.encode()).hexdigest() + ".html")
    if os.path.exists(fn) and os.path.getsize(fn) > 1000:
        return open(fn, encoding="utf-8", errors="replace").read()
    for attempt in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=40) as r:
                body = r.read().decode("utf-8", errors="replace")
            open(fn, "w", encoding="utf-8").write(body)
            return body
        except Exception as e:  # retry, then report
            err = e
            time.sleep(2 * (attempt + 1))
    raise err


def tokens(fragment):
    fragment = re.sub(r"<(script|style|svg)\b.*?</\1>", " ", fragment, flags=re.S)
    parts = re.split(r"<[^>]+>", fragment)
    return [html.unescape(re.sub(r"\s+", " ", p)).strip() for p in parts if p.strip()]


def main_of(h):
    a, b = h.find("<main"), h.find("</main>")
    return h[a:b] if a >= 0 and b > a else h


def meta(h, name):
    m = re.search(r'<meta[^>]+(?:name|property)="%s"[^>]+content="([^"]*)"' % re.escape(name), h)
    return html.unescape(m.group(1)) if m else None


def absu(u):
    return u if u.startswith("http") else BASE + u


def parse_product(url, h):
    out = {"url": url, "slug": url.rsplit("/", 1)[-1]}
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', h, re.S):
        try:
            j = json.loads(m.group(1))
        except Exception:
            continue
        if isinstance(j, dict) and j.get("@type") == "Product":
            off = j.get("offers") or {}
            out.update({
                "name": j.get("name"), "description_ld": j.get("description"), "sku": j.get("sku"),
                "price": off.get("price"), "currency": off.get("priceCurrency"),
                "availability": (off.get("availability") or "").rsplit("/", 1)[-1],
                "condition": (off.get("itemCondition") or "").rsplit("/", 1)[-1].replace("Condition", ""),
                "ld_images": [absu(i) for i in (j.get("image") or [])],
                "brand": (j.get("brand") or {}).get("name") if isinstance(j.get("brand"), dict) else j.get("brand"),
            })
    m = main_of(h)
    cut = m.find("Related products")
    gallery = m[:cut] if cut > 0 else m
    imgs = []
    for u in re.findall(r'(/__l5e/assets-v1/[^"\s)&,]+\.(?:png|jpe?g|webp|gif|avif))', gallery, re.I):
        u = absu(u)
        if u not in imgs:
            imgs.append(u)
    out["images"] = imgs
    t = tokens(gallery)
    # breadcrumb: Home / A / B / Name
    try:
        i = t.index("Home")
        crumbs = []
        for x in t[i + 1:i + 12]:
            if x == "/":
                continue
            crumbs.append(x)
            if out.get("name") and x.strip().lower() == out["name"].strip().lower():
                break
        out["breadcrumb"] = crumbs[:-1] if crumbs and out.get("name") and crumbs[-1].lower() == out["name"].lower() else crumbs
    except ValueError:
        out["breadcrumb"] = []
    crumb_links = re.findall(r'<a[^>]+href="(/[^"#?]*)"[^>]*>([^<]*)</a>', gallery[:6000])
    out["breadcrumb_links"] = [(p, html.unescape(n).strip()) for p, n in crumb_links if p != "/" and not p.startswith("/product/")][:4]

    def after(label, n=1):
        try:
            k = t.index(label)
            return t[k + 1:k + 1 + n]
        except ValueError:
            return []
    out["delivery"] = (after("Delivery") or [None])[0]
    out["delivery_time"] = (after("Delivery time") or [None])[0]
    out["returns"] = (after("Returns") or [None])[0]
    out["warranty"] = (after("Warranty") or [None])[0]
    if "Product description" in t:
        k = t.index("Product description")
        stop = next((j for j in range(k + 1, len(t)) if t[j] in ("Measured and verified", "Specifications", "Buyer assurance", "What's included", "Everything included")), len(t))
        out["description_paras"] = t[k + 1:stop]
    if "Specifications" in t:
        k = t.index("Specifications")
        stop = next((j for j in range(k + 1, len(t)) if t[j] in ("Buyer assurance", "Explore more", "Related products")), len(t))
        sp = t[k + 1:stop]
        out["specs"] = [[sp[j], sp[j + 1]] for j in range(0, len(sp) - 1, 2)]
    if "Everything included" in t:
        k = t.index("Everything included")
        stop = next((j for j in range(k + 1, len(t)) if t[j] in ("Product description",)), k + 1)
        out["included"] = t[k + 1:stop]
    out["badges"] = [b for b in ("New", "Free Delivery", "Best Seller", "On Sale") if b in t[:80]]
    out["seo_title"] = (re.search(r"<title>(.*?)</title>", h, re.S) or [None, None])[1]
    out["seo_description"] = meta(h, "description")
    return out


def parse_page(url, h):
    m = main_of(h)
    t = tokens(m)
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", m, re.S)
    imgs = []
    for u in re.findall(r'((?:/__l5e/assets-v1|/assets)/[^"\s)&,]+\.(?:png|jpe?g|webp|gif|avif|svg))', m, re.I):
        u = absu(u)
        if u not in imgs:
            imgs.append(u)
    prods = []
    for p in re.findall(r'href="(/product/[^"#?]+)"', m):
        if p not in prods:
            prods.append(p)
    subcats = []
    for p in re.findall(r'href="(/[a-z0-9-]+)"', m):
        if p not in subcats and p != "/":
            subcats.append(p)
    return {
        "url": url, "path": url.replace(BASE, "") or "/",
        "title": (re.search(r"<title>(.*?)</title>", h, re.S) or [None, None])[1],
        "description": meta(h, "description"), "og_image": meta(h, "og:image"),
        "h1": html.unescape(re.sub(r"<[^>]+>", "", h1.group(1))).strip() if h1 else None,
        "text": t, "images": imgs, "product_links": prods, "links": subcats,
    }


products, pages, errors = [], [], []


def work(url):
    try:
        h = fetch(url)
        if "/product/" in url:
            return ("p", parse_product(url, h))
        return ("g", parse_page(url, h))
    except Exception as e:
        return ("e", {"url": url, "error": repr(e)})


with ThreadPoolExecutor(max_workers=6) as ex:
    for n, (kind, rec) in enumerate(ex.map(work, urls), 1):
        {"p": products, "g": pages, "e": errors}[kind].append(rec)
        if n % 200 == 0:
            print(n, "done", flush=True)

json.dump(products, open(os.path.join(D, "products.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(pages, open(os.path.join(D, "pages.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
json.dump(errors, open(os.path.join(D, "errors.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(json.dumps({"products": len(products), "pages": len(pages), "errors": len(errors)}))
