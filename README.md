# Platevue (prototype)

A restaurant menu where diners can see each dish in 3D and place it on their table in AR, and
owners can update the menu from their phone. It's built to work offline first. Both sides are
mobile-first web apps (PWA) in one Next.js project.

Developed by **ZorexTech**.

- **Diner:** scan the restaurant's single QR code → `/r/<slug>` (welcome) → `/r/<slug>/menu` (Food / Drinks → sub-category, or search) → tap a dish → 3D view → "On my table" (AR). "My picks" (`/r/<slug>/picks`) keeps chosen dishes on the phone to show the waiter.
- **Owner:** `/admin` (Today), `/admin/dishes` (list, sold-out switch), `/admin/dish?id=…` (edit; `/admin/dish` adds a new one), `/admin/qr`, `/admin/settings`. Changes are saved on the phone first and sync when online.

Brand tokens (colours, type scale) live in `app/globals.css`; fonts are self-hosted in `app/fonts/`; the logo is `components/Logo.tsx`.

Two demo restaurants. `/` lets you choose between them:

- **Cilantro** (`/r/cilantro`), Maitama, Abuja: 264 items ([source](https://cilantrorestaurants.com/menu/abuja/maitama/)), read on 20 Dec 2026. The owner app opens this one.
- **TK Mall Lounge** (`/r/tkmall-lounge`), Kubwa, Abuja: 79 items from its "Talk Restaurant & Grill" à la carte menu ([Canva](https://www.canva.com/design/DAGXqtfvfmU/Uvq6n2CbnR565H3Z6uhHHw/view)), read on 23 Dec 2026.

In Cilantro, the bottles, cans and draught beers have 3D models made from their photos. Vegetable Burger,
the Vanilla milk shake and Masala Chai still have placeholder models; the other food and drinks have none yet.

**Cilantro's photos are for the private prototype only.** Most come from web search and are not licensed for
commercial use, and "cc-search" only means a search filter called them Creative Commons. Check or
replace them before selling or publishing.

**TK Mall's photos are free stock photos** (Creative Commons or public domain, commercial use allowed) of the
same kind of dish, not the restaurant's own plates. Most licences require a credit, so each dish page shows one.
`data/photo-credits.json` lists the source of every photo, with the author and licence for these.

## Run it

Requires Node 20+ and pnpm (the repo pins pnpm via `packageManager`).

```bash
pnpm install
pnpm dev            # http://localhost:3000  (service worker is off in dev)
pnpm build && pnpm start   # production build, with the service worker for offline testing
```

`/` lists the menus to choose from; the owner app is at `/admin`.

To try AR on a phone you need HTTPS. Easiest: deploy to Vercel, or tunnel your local server
(e.g. `npx cloudflared tunnel --url http://localhost:3000`).

- Android (Chrome): WebXR or Scene Viewer.
- iPhone (Safari): AR Quick Look. If a dish has no `.usdz`, `<model-viewer>` converts the GLB on the fly; for best quality add a `usdz` asset.

## Structure

```
app/
  page.tsx                    choose a menu (QR codes skip this and open /r/<slug>)
  r/[slug]/page.tsx           diner welcome (QR landing)
  r/[slug]/menu/page.tsx      diner menu (server-rendered, prerendered for the demo menus)
  r/[slug]/d/[dishId]/page.tsx dish page with 3D/AR viewer
  r/[slug]/picks/page.tsx     my picks + "show to waiter" (localStorage)
  admin/page.tsx              owner Today screen
  admin/dishes/page.tsx       owner dish list (client-only over IndexedDB)
  admin/qr/page.tsx           QR code, printable table cards, share link
  admin/settings/page.tsx     restaurant, sync and storage status
  admin/dish/page.tsx         owner edit page, /admin/dish?id=<uuid> (no id = new dish)
  api/menu/[slug]/route.ts    menu JSON
  api/events/route.ts         diner analytics batch endpoint (stub: logs)
  serwist/[path]/route.ts     builds + serves the service worker at /serwist/sw.js
  sw.ts                       service worker source (caching rules)
  manifest.ts                 web app manifest ("Platevue")
  ~offline/page.tsx           fallback page when offline and not cached
components/
  DishViewer.tsx              <model-viewer> wrapper (client-only), photo fallback, AR button
  AdminApp.tsx                owner dish list
  DishEditor.tsx              owner edit form (reads ?id=)
  OfflineBanner.tsx           "Offline · N changes waiting"
  TrackView.tsx               logs menu_open / dish_open
lib/
  types.ts                    shared types, price formatting (kobo → ₦)
  menu.ts                     getMenu(slug): Supabase if configured, else demo data
  categories.ts               sorts dish categories under Food or Drinks
  photo-credit.ts             author and licence of a stock photo, shown on the dish page
  charges.ts                  works out VAT, service charge, … on the picks total
  useHash.ts                  open sub-category in the URL (/menu#soups), so Back works
  supabase.ts                 Supabase client (null until env vars are set)
  offline/db.ts               Dexie owner store: dishes, dish_assets, outbox
  offline/sync.ts             pushes the outbox on load and on 'online'
  offline/useOwnerStore.ts    owner pages: persist storage, seed demo data, start sync
  offline/events.ts           diner event queue → POST /api/events in batches
data/cilantro-maitama.json    Cilantro's menu: names, descriptions, prices, options, photos
data/tkmall-lounge.json       TK Mall Lounge's menu, same format
data/drink-categories.json    which categories sit under Drinks, per restaurant (the rest are Food)
data/charges.json             taxes and charges added to the prices, per restaurant
data/photo-credits.json       where each photo came from
data/demo-menu.ts             loads the JSON (used until Supabase is set up)
supabase/migrations/0001_init.sql  tables + row level security
supabase/migrations/0002_dish_details.sql  optional dish/restaurant details (heat, serves, …)
supabase/migrations/0003_dish_variants.sql  options with their own price (Veg / Chicken / Prawns)
supabase/migrations/0004_drink_categories.sql  which categories sit under Drinks
supabase/migrations/0005_charges.sql  taxes and charges added to the prices
supabase/seed.sql             both restaurants and menus, generated by `pnpm seed:sql`
scripts/generate-qr.mjs       one QR code per restaurant (PNG + SVG)
scripts/generate-placeholder-models.mjs  writes the placeholder GLBs
public/models/*.glb           placeholder 3D models (stacked cylinders)
public/models/cilantro/*.glb  bottles, cans and draught glasses, made by scripts/bottle-models.py
public/images/menu/*.webp     Cilantro dish photos; "name--option.webp" is the photo for one option
public/images/tkmall/*.webp   TK Mall Lounge dish photos (free stock)
```

## Offline design

| What | Strategy |
| --- | --- |
| App shell, JS/CSS, demo menu pages, admin | Precached at install (Serwist) |
| `/api/menu/*` | Stale-while-revalidate |
| Images | Cache-first (30 days) |
| `.glb` / `.usdz` models | Cache-first (30 days) |
| Owner edits | Written to IndexedDB (Dexie) + outbox; pushed when online |
| Diner analytics | Queued in IndexedDB; sent in batches |

The owner app calls `navigator.storage.persist()` so the browser doesn't evict local data.

Until Supabase is configured, owner edits stay on the phone (the banner says so) and the diner
menu shows the demo data. Prices are stored as integer kobo (650000 = ₦6,500).

## Environment variables

Copy `.env.example` to `.env.local`:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |

Leave them empty to run on the demo data.

## Supabase

1. Create a project, then run everything in `supabase/migrations/` in order, then `supabase/seed.sql`
   (SQL editor, or `supabase db push` with the CLI).
2. Set the env vars above.
3. To edit from `/admin`, the owner needs to sign in and `restaurants.owner_id` must be their
   auth user id (auth isn't wired up yet — see next steps).

RLS: anyone can read restaurants, dishes and assets, and insert view events. Only the
restaurant's owner can write.

## QR code

One QR code per restaurant, reused on every table, the counter and the door:

```bash
pnpm qr cilantro https://your-domain.com          # writes qr/cilantro.png and .svg
```

The link is `/r/<slug>?src=qr` (the `src` lets analytics tell scans from shared links).

## 3D models

Cilantro's bottles, cans and draught glasses are built from their front photos with
`python scripts/bottle-models.py` (needs numpy and Pillow), then `pnpm seed:sql`. The back of each
one repeats the front, because there is only one photo. Their heights are typical sizes, not measured.

Placeholders are regenerated with `pnpm models`. For real dishes, capture with a phone
photogrammetry app (e.g. Polycam, Luma, RealityScan) or commission models, export GLB, then
compress before upload:

```bash
npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress webp
```

Aim for under ~2–3 MB per dish so it loads on mobile data. Model units are metres; AR shows
them at real size, so check the scale.

## Next steps

- Owner sign-in (Supabase Auth, phone OTP) and tie `owner_id`; then sync works end to end.
- Upload photos/models from the owner app to Supabase Storage (`dish_assets`).
- Write `/api/events` into `view_events`; a simple "views per dish" screen for the owner.
- Conflict handling in sync (compare `updated_at`, last write wins per field).
- PNG app icons (192/512) for older Android launchers; SVG icons are used for now.
- Replace placeholder models and photos with real captures of each dish.
- Service worker: once menus live in Supabase, stop precaching demo pages and let runtime
  caching save each menu the first time it's opened (see `app/serwist/[path]/route.ts`).

## Notes

- Next.js 16 with Cache Components is enabled, so route segment configs like
  `export const dynamic` aren't allowed; `app/serwist/[path]/route.ts` exports only
  `generateStaticParams` and `GET` from `createSerwistRoute`.
- Diner pages await `params` inside `<Suspense>`: with Partial Prefetching on, awaiting it at
  the top of the page is an error in dev.
- The owner edit page takes the dish id as `?id=` rather than `/admin/dish/<id>`, so one
  precached page works offline for every dish, including ones created offline. The service
  worker ignores `id` when matching the precache. Owner pages use plain `<a>` links (full page
  loads served by the service worker) instead of `next/link`, whose client-side fetches fail offline.
- `app/sw.ts` is excluded from the main `tsconfig.json` (web-worker types clash with DOM types).
  Type-check it with `pnpm exec tsc -p tsconfig.sw.json`.
