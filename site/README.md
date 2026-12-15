# Afrimax Equipments: Wix Headless Storefront

The online store for **Afrimax Equipments**, a catering and commercial equipment supplier in South Africa (previously primeequipsolutions.co.za). It is built with **Astro** and runs on **Wix Headless**. Wix stores the products, cart, checkout, orders and CMS content.

| | |
|---|---|
| **Live site** | https://headless-smvuznhbgmh-cmsscaleup-140a.wix-site-host.com |
| **Wix dashboard** | https://manage.wix.com/dashboard/f2829fa6-1983-414d-a4ea-090ca66c730e |
| **Site ID** | `f2829fa6-1983-414d-a4ea-090ca66c730e` (see `wix.config.json`) |

---

## Contents

1. [Tech stack](#tech-stack)
2. [Getting started](#getting-started)
3. [Build and release](#build-and-release)
4. [Project structure](#project-structure)
5. [Pages and routes](#pages-and-routes)
6. [Features](#features)
7. [Customer reviews](#customer-reviews)
8. [Branding and design](#branding-and-design)
9. [Content managed in the dashboard](#content-managed-in-the-dashboard)
10. [Known notes and gotchas](#known-notes-and-gotchas)
11. [Open items](#open-items)

---

## Tech stack

| Layer | Tool |
|---|---|
| Framework | Astro 7 (`output: "server"`) with the Wix hosting adapter |
| Interactive UI | React 18 islands (cart, search, filters, product view) |
| Styling | Tailwind CSS v4 (`@theme` tokens in `src/styles/global.css`) |
| Wix SDK | `@wix/sdk`, `@wix/stores`, `@wix/ecom`, `@wix/data`, `@wix/categories`, `@wix/seo`, `@wix/redirects`, `@wix/essentials` |
| CLI | `@wix/cli`, installed in the project (always run it with `npx wix`) |

---

## Getting started

**Requirements:** Node 24+ and npm.

```bash
npm install
npm run dev        # wix dev: local dev server connected to the live Wix site
```

### Environment variables

`.env.local` holds the variables below. **Never commit this file or share its values.**

| Variable | Purpose |
|---|---|
| `WIX_CLIENT_ID` | Public OAuth client ID of the site |
| `WIX_CLOUD_PROVIDER` | Set by Wix hosting |
| `WIX_CLIENT_INSTANCE_ID` | Injected by Wix hosting at release |
| `WIX_CLIENT_PUBLIC_KEY` | Injected by Wix hosting at release |
| `WIX_CLIENT_SECRET` | Injected by Wix hosting at release |

The build only checks that these variables exist. Wix fills in the real values when you release.

---

## Build and release

On Windows, run these commands from the `site/` folder, in this order:

```bash
node scripts/patch-windows-build.mjs      # 1. patch the Windows build issue
npx astro build                           # 2. build into dist/
npx wix release -c "Short comment" -t minor   # 3. publish to the live site
```

- The release goes live straight away on the live site URL above.
- Pages may be cached for a short time. To check a change, add `?v=123` to the URL.
- To mint a site token for REST calls, run `npx wix token --site <siteId>`. Use the CLI installed in the project, not `npx @wix/cli@latest`. Never save the token to a file.

---

## Project structure

```
site/
├── astro.config.mjs           Astro + Wix + React + Tailwind config
├── wix.config.json            Site ID and app ID
├── AGENTS.md / CLAUDE.md      Rules for AI coding agents (Wix API rules)
├── public/
│   └── brand/                 Afrimax logo, icon, favicon
├── scripts/
│   ├── patch-windows-build.mjs   Run before every build on Windows
│   └── zip-release.py
└── src/
    ├── layouts/
    │   └── SiteLayout.astro   Header, footer, SEO, favicon, noindex option
    ├── pages/                 Routes (see below)
    │   └── api/reviews.ts     POST endpoint for review submissions
    ├── components/
    │   ├── PolicyPage.astro, AssuranceIcon.astro
    │   └── storefront/        React islands: ShopView, ProductGrid, ProductCard,
    │                          ProductDetailView, ProductDescription, CartDrawer,
    │                          CartButton, QuickAdd, OptionPicker, FilterPanel,
    │                          LiveSearch, MobileSearch, AddedToast
    ├── hooks/storefront/      React hooks for the cart, shop and product stores
    ├── wix/
    │   ├── sdk.ts, config.ts  Wix client setup
    │   ├── storefront/        Catalog, cart, product and shop data layer
    │   ├── cms/               CMS data layer (items, queries)
    │   └── media.ts, money.ts, rich-content.ts
    ├── data/
    │   ├── site.ts            Business info: name, phone, email, logo
    │   ├── policies.ts        Text for the delivery, returns, warranty, terms and privacy pages
    │   └── category-slugs.json
    └── styles/global.css      Theme tokens and the custom section styles
```

---

## Pages and routes

| Route | Page |
|---|---|
| `/` | Home: 3D product ring hero, categories, featured products, reviews, FAQ |
| `/shop` | All products, with filters and search |
| `/category/[slug]` | Category listing |
| `/product/[slug]`, `/products/[slug]` | Product detail page |
| `/catering-equipment` | Catering equipment blueprint page |
| `/about`, `/contact` | Company pages |
| `/delivery`, `/returns`, `/warranty`, `/terms`, `/privacy`, `/cookie-policy` | Policy pages |
| `/[slug]` | Catch-all for old URLs and redirects |
| `/api/reviews` | POST only: saves a visitor review (hidden until approved) |

---

## Features

- **Wix Stores catalogue:** products, categories, product options and prices in ZAR.
- **Cart and checkout:** a cart drawer, quick add and an "added" toast. Checkout uses Wix's hosted checkout.
- **Live search:** on desktop and mobile.
- **Shop filters:** by category, price and options.
- **Product pages:** a custom-designed description layout, plus WhatsApp and quote buttons.
- **SEO:** page titles and meta tags managed through Wix SEO, and old-URL redirects.
- **Responsive:** tested at 390px (mobile) and 1440px (desktop) with no horizontal overflow.
- **Offline / EFT payment:** set up in Wix Payments and waiting on the client's bank details.

---

## Customer reviews

Visitors can submit reviews. **The owner decides which reviews are shown.**

**How it works**
1. A visitor clicks **"Share your review"** on the home page and fills in the form: star rating, name, town, review, and optionally their business and product.
2. `src/pages/api/reviews.ts` checks and cleans the input. It applies length limits and has a honeypot field to block spam. It saves the review to the CMS with **`show = false`**.
3. The home page only shows reviews where **`show = true`**.

**Approving a review (owner)**
1. Open the dashboard: **CMS → Customer Reviews**.
2. Tick **`show`** to publish a review. Untick it to hide the review, or delete it.

**CMS collection `reviews`**

| Field | Type |
|---|---|
| `name`, `town`, `business`, `product`, `review` | Text |
| `rating` | Number (1 to 5) |
| `photo` | Image (optional) |
| `show` | Boolean (approval) |
| `reviewDate` | Date |

**Preview mode:** `/?preview=reviews` shows the section filled with the client's example content so they can see the layout. It only appears while there are no approved reviews. The page is marked `noindex`, and the example content never appears on the normal home page.

---

## Branding and design

- **Brand:** Afrimax Equipments. The logo is in `public/brand/afrimax-logo-800.png`, and the icon and favicon are in `public/brand/`.
- **Palette:** navy and amber. The tokens are defined in `src/styles/global.css` (`@theme`).
- **Business details** (name, phone, email, address) are in **`src/data/site.ts`**. Change them there and they update across the site.
- The business name is also set in the Wix business profile, which is used on the checkout and other Wix pages.

---

## Content managed in the dashboard

| What | Where in the Wix dashboard |
|---|---|
| Products, prices, stock, images | Store Products |
| Categories | Store Products → Categories |
| Orders | eCommerce → Orders |
| Payment methods (incl. manual/EFT) | Settings → Accept Payments |
| Customer reviews | CMS → Customer Reviews |
| Business name / logo for Wix pages | Settings → Business Info |

---

## Known notes and gotchas

- **Use Wix docs only:** don't write Wix API calls from memory. Check them against the official docs first (see `AGENTS.md`).
- **Astro classes:** use `class:list={[...]}` for arrays. `class={[...]}` breaks the output.
- **Tailwind v4 preflight** removes the default margin on `<dialog>`, so add `m-auto` to centre it.
- **Node version:** `npx @wix/cli@latest` needs a newer Node version. Use `npx wix`, the CLI installed in the project.
- **"Built on Wix Headless" badge:** Wix adds this badge to the page on mobile. It is not part of our code.

---

## Open items

- [ ] **New email address:** the site still uses `sales@primeequipsolutions.co.za` (in `src/data/site.ts`).
- [ ] **Bank details** for the manual/EFT payment option.
- [ ] **Delete the 12 Wix sample products** to remove the Color/Size shop filters. Wait for approval before doing this.
- [ ] **Collect real customer reviews** and approve them in the CMS.
