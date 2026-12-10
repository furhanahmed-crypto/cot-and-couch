# Architecture

Showroom website for Cot & Couch: a shop for customers and a staff console at `/admin`.
This page describes the code as it is. Coding rules are in [RULES.md](./RULES.md).

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router). This version has breaking changes: read `node_modules/next/dist/docs/` first. |
| UI | React 19, Tailwind 4, shadcn/ui |
| Database | Neon Postgres + Drizzle ORM (`neon-http` driver) |
| Auth | Neon Auth (email + password, cookie sessions) |
| Validation | Zod (`src/validation/`) |
| Client state | One Zustand store (`src/stores/shop-store.ts`): cart count and wishlist ids. "Recently viewed" ids live in `localStorage` (`src/lib/recently-viewed.ts`) |

## Folders

```
src/
  app/          (shop) pages + actions.ts (home, catalogue, product, cart, wishlist, search, about, contact,
                my-orders), (auth) login/register/privacy, admin/<screen>/ page.tsx + actions.ts
                (dashboard, products, categories (+ colours tab), orders, leads, media, settings, team)
  components/   ui/ (shadcn), shop/, admin/ (shell, common/, one folder per screen), shared/
  services/     one folder per area: queries.ts / mutations.ts for the shop, admin-queries.ts / admin-mutations.ts
                for the admin (catalogue, cart, wishlist, orders, leads, products, categories, addons, colours,
                media, settings, users, storage (R2), dashboard, auth)
  validation/   Zod schemas for user input, one file per area (common, shop, catalogue, products, orders, leads,
                media, settings, team)
  types/        DTOs per area (catalogue, cart, shop, admin-*), action.ts, pagination.ts, db.ts (row types from the schema)
  constants/    routes, categories, admin-nav, enum value lists with labels and badge tones (products, orders, leads, media, users)
  db/           index.ts (client), schema/, seed/
  lib/          small helpers: format, money, pricing, order-lines, variant-picker, product-filters, list params,
                db-errors, recently-viewed (most are unit tested)
  stores/  hooks/
  proxy.ts      Next.js request proxy (auth)
drizzle/        SQL migration
scripts/        db-reset, db-check (+ db-smoke.sql)
docs/           see docs/README.md
```
## Catalogue

- **Categories:** Mattresses, Cots, Sofas, Recliners. The shop shows Cots as "Beds".
- **Variant fields:** each category stores which optional axes the product editor shows (`use_dimensions`, `use_thickness`, `use_seats`, `use_colour`). Staff set these on create/Details. Defaults are all off; seed and migration backfill the four known categories. Size label is always available. The shop PDP stays data-driven (only shows axes present on variants).
- **Slugs:** category and product slugs are generated from the name on create (`toSlug` + `-2`, `-3`… for uniqueness) and are never shown or edited in the admin. Renaming leaves the slug unchanged so shop URLs stay stable.
- Every price is in `product_variants` (and `addon_prices`). Nothing is priced in code.
- **Mattresses:** product = brand + model. Variants = size x thickness.
- **Cots:** product = range (8, one per range on the two client sheets). Variants = size (75 and 78 in) x wood finish. Each product's quality is its range, which holds the warranty, the construction and the add-on prices (Affordable sheet or All Categories sheet). Add-ons are category-wide.
- **Sofas:** product = range (12, one per row of the client sheet). Variants = model (3+1+1, 3+2, 3-Seater, Bed + Lounger…). The sheet's "3+1+1 / 3+2" price row is stored as two variants at the same price so shoppers can pick either set. Each product's quality is its range; its add-ons belong to the product (Add bed, L-shape corner, Center cup holders, Matching center table), one fixed price each. Sofas never offer recliners. Sofa pages title the size "Model", show the seat count and the notes from the client's sofa sheet.
- **Recliners:** a category of their own, fully apart from sofas. Every recliner on the sofa sheet's RECLINERS column is a product: Affordable Recliner, Premium Recliner (types Manual, Motorized, RRR) and High Back Recliner Seat (Manual, Motorized; one seat per unit, made to match the two High Back sofas). No add-ons. Recliner pages title the size "Type" and share the sofa sheet's notes. The seed keeps the sheet order and features Affordable Recliner.
- **Product page:** `lib/variant-picker.ts` picks one variant from quality, size, thickness and colour. A choice the current quality does not have is shown disabled.
- **Sort priority:** every list that staff can order uses a `sort_priority` column; lower shows first. Products show by `products.sort_priority` (shop "Recommended" and the admin default). The seed numbers each category by lowest price, cheapest first (Recliners keep the sheet order); staff can change it per product.
- **Product photos** are uploaded in Admin → Products → Images and stored in Cloudflare R2 (`services/storage/r2.ts`, one request per photo, 4 MB max). Staff drag to set the order (`sort_priority`) and mark one photo **primary**: it shows on cards and first in the product gallery. Removing or replacing a photo also deletes its file. No photo → "Photo coming soon".
- **Product cards** have no "add to cart" button: cots and sofas need choices first, so adding happens on the product page.
- **Category filters** live in the URL and run in the browser over the category's cards (`lib/product-filters.ts`).
- **Recently viewed:** the product page saves its id in this browser's `localStorage` (newest first, at most 16). The home page reads the ids and loads the cards from the server; removed or unpublished products are left out. "Clear browse history" in the account menu empties it.
- **Customer activity** (views, wishlist, call / WhatsApp / visit / callback taps, logins) is saved as lead events for staff.

## Database

- 24 tables, no prefix, schema in `src/db/schema/`, migrations in `drizzle/` (`0000_init.sql` onward). Full design: [DATABASE.md](./DATABASE.md).
- Seed: `src/db/seed/` (client price lists + dummy people, orders, leads, media).
- Catalogue, products, variants, media, store settings, cart, wishlist and orders are read per request (no `"use cache"` on shop data). Shop and admin layouts set `export const instant = false` so Cache Components allows that uncached IO; dynamic slots still stream behind `<Suspense>`.
- The DB holds seed data only. There are no real customers or orders.

## Admin

- Every list: page header, toolbar (search + filters in the URL), table, pagination (20 per page). Shared pieces are in `components/admin/common/`.
- Every change goes through a server action: Zod check, `requireStaff()`, service, then refresh. The browser runs it with `useActionToast` (loading, then success or error toast); field errors show under the field.
- Deletes and other hard-to-undo actions ask first (`ConfirmationModal`).
- Order prices are worked out on the server (`lib/order-lines.ts`, same add-on rules as the cart). Order status history is written by a database trigger.
- Full screen list and rules: [ADMIN-UX.md](./ADMIN-UX.md) and [EDGE-CASES.md](./EDGE-CASES.md).

## Auth and roles

- One login page, `/login`, for customers and staff.
- A guest on a protected URL sees the login screen at that URL (`proxy.ts` rewrites instead of redirecting) and lands there after signing in. `safeReturnTo()` only allows paths inside the app.
- Every staff page calls `requireStaffPage()` or `requireAdminPage()` first: the admin layout alone does not stop a page from rendering.
- `profiles.role` is `admin`, `team` or `customer`.
- `/admin` checks the role on the server (`getStaffProfile()` in `services/auth/require-staff.ts`) and redirects everyone else to `/`.
- Team users do not see Categories, Store or Team in the sidebar; those pages call `requireAdminPage()` and admin-only actions call `requireStaff("admin")`. Media is hidden from the sidebar for everyone but `/admin/media` still works.
- Shop also has `/about` and `/contact` (enquiry form → guest lead). Fixed Contact + WhatsApp FABs sit on every shop page. Theme toggle uses an 850ms circle view-transition (DayFlow-style).
- Shop actions call `requireProfile()`; an expired session returns "Please sign in again".
- Authorise by `profile.id` and `role`, never by comparing email strings.
- Secrets live in `.env.local` (git-ignored). Never commit them.

## Environment variables

`DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `NEON_AUTH_JWKS_URL`, `NEON_BRANCH`, `NEXT_PUBLIC_DEV_MODE`.
Optional: `NEXT_PUBLIC_SITE_URL` (canonical and share-image URLs), `ADMIN_EMAIL` / `ADMIN_PASSWORD` (temporary admin login: server-only, development builds only, adds "Sign in as admin" to `/login`), `SEED_STAFF_EMAILS` (comma-separated Neon Auth emails that `db:seed` makes admin; defaults to `ADMIN_EMAIL`).
Product photos: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` (Cloudflare R2; without them uploads show "Image storage is not set up yet"). See `.env.example`.
Domains: the site runs on `https://cot-and-couch.vercel.app` and photos on the bucket's r2.dev address until the client has a real domain. Moving to it changes `NEXT_PUBLIC_SITE_URL`, `R2_PUBLIC_URL`, Neon Auth domains and the saved photo URLs: follow [DOMAIN.md](./DOMAIN.md).

## Brand

`brand.config.ts` (root, imported as `@brand`) is the single source for name, tagline, SEO, logos, icons and colours. Store contact details stay in the database (Admin → Store). Icons and the share image live in `public/images/brand/`.

## Commands

```bash
bun run dev            # dev server
bun run build          # production build
bun run lint
bun run test           # unit tests (Vitest)
bun run db:generate    # SQL migration from schema changes
bun run db:migrate     # apply migrations
bun run db:reset --yes # drop all app tables, then migrate (Neon Auth untouched)
bun run db:seed        # clear app tables and seed
bun run db:check       # constraint and trigger smoke test (saves nothing)
bun run db:studio      # browse tables
```

## Decisions still in force

- Admin and DB call the category **Cots**; the shop calls it **Beds**.
- Customers can save a cart. There is no online payment.
- Theme, colours and fonts stay as they are ([DESIGN.md](./DESIGN.md)).
