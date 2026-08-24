# IRONVAULT — Motorcycle Lifestyle & Rider Gear (web16)

## Project Overview

**Brand:** IRONVAULT  
**Niche:** Motorcycle Lifestyle & Rider Gear  
**Keywords:** "gift for motorcycle rider"  
**Company:** IronVault LLC, Denver, Colorado, USA  
**Style:** Black / Metallic / Industrial  
**Type:** Static frontend, API-ready, no backend  

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16.2.10 (App Router, Turbopack) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 4 + CSS Variables |
| Animation | Framer Motion 12 |
| State | Zustand 5 (persisted cart/auth) |
| Icons | lucide-react 1 |
| Fonts | System font stack (Oswald/Bebas/Inter/JetBrains Mono via CSS fallbacks) |

**IMPORTANT:** Google Fonts (`next/font/google`) were removed because the build environment cannot reach `fonts.gstatic.com`. Fonts are loaded via CSS `font-family` with system fallbacks. If deploying to an environment with internet access, you can re-add `next/font/google` imports in `src/app/layout.tsx`.

## Commands

```bash
npm run dev      # Dev server on :3000
npm run build    # Production build (Turbopack)
npm run start    # Start production server
npm run lint     # ESLint
```

## Design System

### Colors (CSS Variables in globals.css)
```
--color-bg-primary:    #0A0A0A  (Obsidian Black)
--color-bg-secondary:  #1A1A1D  (Gunmetal)
--color-bg-tertiary:   #232323  (Charcoal)
--color-metal-silver:  #8E8E93  (Brushed Aluminum)
--color-metal-light:   #C7C7CC  (Chrome Highlight)
--color-text-primary:  #E5E5E7  (Off-White)
--color-text-secondary:#A1A1A6  (Silver Gray)
--color-brand-cta:     #FF6B1A  (Molten Orange)
--color-danger:        #D32F2F  (Brake Red)
--color-success:       #4CAF50  (Engine Green)
--color-warning:       #FFC107  (Caution Yellow)
```

### Fonts
- Headings: `'Oswald', 'Arial Narrow', 'Helvetica Neue', sans-serif`
- Display: `'Bebas Neue', 'Impact', 'Arial Black', sans-serif`
- Body: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`
- Mono: `'JetBrains Mono', 'Fira Code', 'Consolas', monospace`

### Utility Classes (globals.css)
- `.metal-text` — Gradient silver text
- `.metal-bg` — Metallic gradient background
- `.brushed-metal` — Brushed metal texture
- `.glass` — Glassmorphism (blur + transparency)
- `.glow-cta` — Orange glow box-shadow
- `.btn-industrial` — Industrial button with shimmer sweep
- `.card-industrial` — Product card with hover elevation
- `.divider-metal` — Metallic horizontal divider
- `.input-industrial` — Dark input with orange focus
- `.skeleton-shimmer` — Loading shimmer

## Project Structure

```
web16/
├── src/
│   ├── app/                          # Next.js App Router pages
│   │   ├── layout.tsx                # Root layout (Header/Footer/CartDrawer/CookieBanner/Toast)
│   │   ├── page.tsx                  # Homepage (Hero + Categories + Featured + Gift Banner + Story + Reviews)
│   │   ├── globals.css               # Global styles + design tokens + utility classes
│   │   ├── about/page.tsx            # About page
│   │   ├── account/page.tsx          # User account (orders/wishlist/addresses/settings)
│   │   ├── blog/
│   │   │   ├── page.tsx              # Blog list
│   │   │   └── [slug]/page.tsx       # Blog post detail
│   │   ├── cart/page.tsx             # Cart page with order summary
│   │   ├── checkout/page.tsx         # 4-step checkout (Info→Shipping→Payment→Confirm)
│   │   ├── contact/page.tsx          # Contact form + info
│   │   ├── gift-guide/page.tsx       # SEO gift guide page
│   │   ├── legal/
│   │   │   ├── privacy-policy/page.tsx     # Colorado Privacy Act compliant
│   │   │   ├── terms-of-service/page.tsx   # CO governing law, DMCA, arbitration
│   │   │   ├── refund-policy/page.tsx      # 7-day return window
│   │   │   ├── shipping-policy/page.tsx    # Shipping methods/rates/CO tax
│   │   │   ├── cookie-policy/page.tsx      # CPA/GPC compliant
│   │   │   └── accessibility/page.tsx      # WCAG 2.1 AA statement
│   │   ├── login/page.tsx            # Login form + social login placeholders
│   │   ├── product/[slug]/page.tsx   # Product detail (gallery/variants/specs/related)
│   │   ├── register/page.tsx         # Registration with password strength
│   │   └── shop/[category]/page.tsx  # Category listing with sort/filter/subcategory tabs
│   ├── components/
│   │   ├── animations/
│   │   │   ├── MagneticButton.tsx    # Cursor-following button
│   │   │   └── RevealOnScroll.tsx    # Scroll-triggered fade+slide reveal
│   │   ├── cart/
│   │   │   └── CartDrawer.tsx        # Slide-in cart drawer (right side)
│   │   ├── layout/
│   │   │   ├── Header.tsx            # Sticky header + announcement bar + mega menu
│   │   │   ├── Footer.tsx            # 4-column footer + newsletter + payment icons
│   │   │   ├── CookieBanner.tsx      # CPA cookie consent banner
│   │   │   └── LegalPage.tsx         # Reusable legal page layout
│   │   ├── product/
│   │   │   └── ProductCard.tsx       # Product card with hover image swap + quick add
│   │   └── ui/
│   │       ├── Badge.tsx             # Sale/New/Hot/Featured badges
│   │       ├── Button.tsx            # Industrial button (5 variants, 4 sizes)
│   │       ├── Input.tsx             # Form input with label/error/icon
│   │       ├── Spinner.tsx           # Gear-style loading spinner
│   │       └── Toast.tsx             # Toast notification provider
│   ├── config/
│   │   └── site.ts                   # Site config + categories + nav links
│   ├── data/
│   │   ├── products.ts               # 91 products (real Shopify data) ← GENERATED, DO NOT EDIT MANUALLY
│   │   └── blog.ts                   # 3 blog posts
│   ├── lib/
│   │   ├── api.ts                    # API client (products/cart/auth/checkout) — swap fetchAPI for real backend
│   │   └── utils.ts                  # formatPrice, cn, slugify, calculateDiscount
│   ├── store/
│   │   ├── cartStore.ts              # Zustand cart store (persisted: localStorage "ironvault-cart")
│   │   ├── authStore.ts              # Zustand auth store (persisted: localStorage "ironvault-auth")
│   │   └── uiStore.ts                # Zustand UI store (mobile menu/mega menu/search)
│   └── types/
│       └── index.ts                  # TypeScript interfaces (Product, Cart, User, BlogPost, etc.)
├── scraper/                          # Python web scraper tools
│   ├── venv/                         # Python virtual environment
│   ├── scrape_shopify.py             # MAIN scraper: fetches real products from Shopify stores
│   ├── scrape_real_products.py       # Alternative scraper (HTML parsing)
│   ├── scrape_products.py            # v1 scraper (Unsplash/Openverse/LoremFlickr)
│   ├── download_all_images.py        # Unsplash CDN image downloader
│   ├── generate_products.py          # Synthetic product data generator (fallback)
│   ├── generate_json.py              # Image index JSON generator
│   ├── fix_specs.py                  # Data fixer: tuple→object for specs
│   ├── fix_images.py                 # Data fixer: image array format
│   └── data/
│       └── scraped_images.json       # Image path mapping per subcategory
├── public/
│   └── images/
│       └── products/                 # 120 WebP+JPG product images (800×800, processed)
│           ├── gloves/               (17 images)
│           ├── riding-glasses/       (14 images)
│           ├── neck-gaiter/          (8 images)
│           ├── wallet-chain/         (10 images)
│           ├── saddle-bag/           (16 images)
│           ├── tank-bag/             (7 images)
│           ├── tool-bag/             (7 images)
│           ├── helmet-hanger/        (7 images)
│           ├── bike-display-stand/   (20 images)
│           ├── maintenance-organizer/(7 images)
│           └── gift-box/             (7 images)
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
└── eslint.config.mjs
```

## Product Data

**Source:** Real products scraped from Shopify stores (Biltwell Inc + Lowbrow Customs)  
**Total:** 91 products  
**File:** `src/data/products.ts` (GENERATED by `scraper/scrape_shopify.py` — do not edit manually)

### Category Distribution
| Category | Count |
|---|---|
| rider-essentials | 44 |
| motorcycle-storage | 16 |
| garage | 21 |
| gifts-for-riders | 10 |
| **Total** | **91** |

### Re-scraping Products
```bash
# Activate venv and run scraper
scraper\venv\Scripts\python.exe scraper\scrape_shopify.py
```
The scraper:
1. Fetches `/products.json?limit=250` from each Shopify store
2. Categorizes products by keyword matching (KEYWORD_MAP in script)
3. Downloads and processes images (crop to square, resize 800×800, WebP+JPG, sharpen)
4. Generates `src/data/products.ts` with real names/prices/descriptions/images
5. Updates `scraper/data/scraped_images.json`

### Adding More Stores
Edit `STORES` list in `scraper/scrape_shopify.py`:
```python
STORES = [
    "https://www.biltwellinc.com",
    "https://www.lowbrowcustoms.com",
    # Add more Shopify stores here:
    # "https://www.example-store.com",
]
```

## API-Ready Architecture

All data operations go through `src/lib/api.ts`. Currently uses static data from `src/data/`. To connect a real backend:

1. Set `NEXT_PUBLIC_API_URL` environment variable
2. Replace the static data imports in pages with API calls:
   - `getProductsByCategory()` → `api.products.getByCategory()`
   - `getProductBySlug()` → `api.products.getBySlug()`
3. Cart/auth stores already have the right interface — just wire API calls into the store actions

### API Endpoints (pre-configured)
```
GET    /products?category=X&sub=Y    → Product[]
GET    /products/:slug               → Product
POST   /cart/items                   → Cart
PUT    /cart/items/:id               → Cart
DELETE /cart/items/:id               → Cart
POST   /auth/login                   → { user, token }
POST   /auth/register                → { user, token }
POST   /checkout/sessions            → { sessionId, url }
```

## State Management

### Cart Store (`src/store/cartStore.ts`)
- Persisted to `localStorage` key `ironvault-cart`
- Actions: `addItem`, `removeItem`, `updateQuantity`, `clearCart`, `openCart`, `closeCart`
- Computed: `getTotalItems()`, `getSubtotal()`

### Auth Store (`src/store/authStore.ts`)
- Persisted to `localStorage` key `ironvault-auth`
- Actions: `login`, `logout`, `toggleWishlist`, `isInWishlist`
- Currently uses mock auth (setTimeout + fake token)

### UI Store (`src/store/uiStore.ts`)
- Mobile menu, mega menu, search overlay state

## Legal Compliance (Colorado)

All 6 legal pages are in `src/app/legal/`:
1. **Privacy Policy** — CPA compliant (consumer rights, GPC, DSAR, sensitive data, retention)
2. **Terms of Service** — CO governing law, binding arbitration in Denver, DMCA
3. **Refund Policy** — 7-day return window (changed from 30 per user request)
4. **Shipping Policy** — Methods/rates, CO sales tax (2.9% + local), international
5. **Cookie Policy** — CPA/GPC compliant, cookie categories, third-party list
6. **Accessibility Statement** — WCAG 2.1 AA

Cookie consent banner (`CookieBanner.tsx`) stores consent in localStorage.

## Key Decisions & Gotchas

1. **No Google Fonts** — `next/font/google` removed due to network restrictions. Fonts use CSS `font-family` fallbacks. Re-add if deploying with internet access.

2. **Products.ts is generated** — Always run `scraper/scrape_shopify.py` to update. Manual edits will be overwritten.

3. **Specs format** — `specs` field must be `{label: string, value: string}[]`, not tuples. The `fix_specs.py` script can fix if needed.

4. **Null handling** — `compareAtPrice` and `badge` are optional (`?:`). The generator only includes them when they have values. Do not set to `null`.

5. **Payment icons** — Footer uses HTML/CSS divs (not SVG) for payment brand logos. Visa (#0F2B5B), Mastercard (red+orange circles), Amex (#1F72CD), Discover (orange circle), PayPal (dual-color text), Apple Pay (Apple SVG + text).

6. **No social media links** — Removed per user request. `siteConfig.social` was deleted from config.

7. **7-day returns** — Changed from 30-day to 7-day per user request. Reflected in: refund policy page, homepage trust bar, product detail page.

8. **Turbopack** — Build uses Turbopack (default in Next.js 16). If issues arise, can disable with `--no-turbopack` flag.

## Known Issues / TODO

1. **Product images** — Some subcategories have few real images (tank-bag: 7, tool-bag: 7, helmet-hanger: 7). Products cycle through available images. More stores = more images.

2. **Missing subcategories** — `tank-bag`, `tool-bag`, `helmet-hanger`, `maintenance-organizer` have 0-1 real products from Shopify. Need to find more stores or add manually.

3. **Gift bundles** — 10 gift bundles are synthetic (not scraped). They use real product images but bundle names/prices are curated.

4. **Blog** — 3 blog posts are manually written, not scraped.

5. **Search** — Search icon in header exists but search functionality is not implemented (no search page/modal).

6. **Product reviews** — Rating/reviewCount are randomly generated, not real.

7. **Checkout** — Mock checkout flow. No real payment processing. Order confirmation is fake.

8. **Auth** — Mock auth. No real user registration/login. Token is hardcoded "demo-token".

## Environment

- **OS:** Windows (PowerShell 5.1)
- **Node:** v22+ (Next.js 16 requires)
- **Python:** 3.14.5 (for scraper)
- **Package Manager:** npm

## Build Status

✅ Build passes — 19 routes generated  
✅ All pages return 200  
✅ 91 real products from Shopify stores  
✅ 120 processed product images (WebP+JPG)  
✅ Colorado CPA compliant legal pages  
✅ API-ready architecture  
✅ Responsive + animated  

---

**Generated:** 2026-07-21  
**Last scraper run:** Biltwell Inc (250 products) + Lowbrow Customs (250 products) → 91 categorized
