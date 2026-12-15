# Admin UI/UX

How every admin screen is laid out and behaves. Colours and fonts are in [DESIGN.md](./DESIGN.md).

## 1. UX principles

1. **One screen, one job.** A page manages one kind of thing. No page manages four unrelated lists.
2. **Same layout everywhere.** Page header → toolbar → table → pagination. Editors: tabs → form → save. Learn one page, know them all.
3. **Plain words.** The client's terms: Product, Quality (Range on cots), Size, Add-on, Recliner, Brand, Colour, Sort priority, Order, Lead.
4. **Show real data only.** No placeholder numbers, no fake metrics.
5. **Safe by default.** Every destructive or hard-to-undo action asks first. Every action gives feedback.
6. **Fast to scan.** Key fields left, status as a badge, actions in a row menu on the right.

## 2. Layout and spacing

| Element | Rule |
|---|---|
| Shell | Espresso sidebar (collapsible on mobile via sheet), content on cream |
| Page padding | `p-4` mobile, `p-6` desktop; content `max-w-7xl` |
| Vertical rhythm | `space-y-6` between page sections, `space-y-4` inside a card, `space-y-2` label → input |
| Forms | `max-w-2xl`, one column; two columns only for short pairs (MRP / Price) |
| Page title | `text-2xl font-semibold` (Fraunces) + one-line `text-sm text-muted-foreground` description |
| Section title | `text-lg font-semibold` |
| Body, table, inputs | `text-sm` |
| Meta (SKU, dates) | `text-xs text-muted-foreground` |
| Table rows | `py-3`, numbers right-aligned, money with `formatPrice` |
| Buttons | One primary per view (top right). Destructive buttons only inside confirm dialogs or row menus |

## 3. Shared components (`components/admin/common/`)

Used by every screen. URL changes go through `hooks/use-url-params.ts` (changing a filter resets `?page=`); page maths in `lib/list-params.ts` (`PAGE_SIZE` 20).

| Component | Built on | Job |
|---|---|---|
| `AdminPageHeader` | — | Title, description, primary action slot |
| `AdminBreadcrumbs` | — | Trail above a detail page title (Products › Mattresses › Wake Fit › product). Every item but the last is a link. Replaces "‹ Back" links |
| `DirectoryTable` | plain `<table>` | Every admin list. Takes `columns` (`key`, `header`, `cell`, `align`, `isPrimary`, `hideBelow`), `rows`, optional `actions` (the ⋯ menu per row). The primary column takes the spare width, the rest fit their content. Renders the empty state when no rows. No sorting logic inside: sort comes from the URL |
| `TableToolbar` | — | Row with search + filters + "Clear filters" |
| `SearchInput` | shadcn `Input` | Debounced (300 ms), writes `?q=` to the URL |
| `FilterSelect` | shadcn `Select` | One filter, writes `?<name>=` to the URL; "All" option clears it |
| `TablePagination` | shadcn `Button` | Prev / next + "21–40 of 132"; writes `?page=` |
| `RowActions` | shadcn `DropdownMenu` | "…" menu per row (Edit, Publish, Delete) |
| `StatusBadge` | shadcn `Badge` | `label` + `tone` (neutral, outline, accent, strong, danger: brand colours only). Labels and tones per status live in `constants/` (`ORDER_STATUS_TONES`, …) |
| `EmptyState` | — | Icon, sentence, optional action ("No products yet. Add product") |
| `FormDialog` | shadcn `Dialog` | Every add / edit form: fields, Cancel, one Save; Enter submits |
| `AddButton`, `OptionSelect`, `ActiveSwitchField`, `UrlTabs` | — | The page's "Add …" button + its dialog; a form select ("" = none); a labelled switch; tabs kept in `?tab=` |
| `ConfirmationModal` | shadcn `Dialog` | Shared confirm with pending state. Lives in `components/ui/confirmation-modal.tsx` because the shop uses it too; there is no second confirm component |
| `FormField` | shadcn `Label` + input | Label, input, help text, error text in one place |
| `SectionCard` | — | Titled card on detail pages (order detail, new order) |
| `MoneyInput` | shadcn `Input` | `₹` prefix, digits only, no decimals |
| `SaveBar` | — | Sticky bottom bar on editors: "Unsaved changes" + Save; the browser warns before closing or reloading the tab. In-app links are not blocked (Next has no route-change guard) |
| `TableSkeleton`, `FormSkeleton` | shadcn `Skeleton` | `loading.tsx` states (`skeletons.tsx`) |

Shell: `components/admin/admin-shell.tsx` + `admin-sidebar.tsx`, nav from `constants/admin-nav.ts`. `app/admin/error.tsx` is the error boundary with a retry button. The top bar shows Home › section; on a detail page the section is a link back to its list.

TanStack Table is **not** added: server-side filters and pagination through the URL keep the table a plain component.

## 4. Feedback rules

- **Toasts**: every mutation goes through `useActionToast` → loading, then success or error. No silent saves, no `alert()`.
- **Confirm first** for: delete (anything), archive product, unpublish product, deactivate quality / brand / colour, change order status to `closed` or `issue`, change a staff role, remove staff access.
- **Buttons** are disabled while pending. Forms keep values on error.
- **Errors in forms** show under the field, plus a toast for the overall failure. Zod issues come back as `fieldErrors` (`validationError` in `lib/action-result.ts`); `useActionToast().run(action, messages, onSuccess, onError)` hands them to the form.
- **Duplicates** (unique violations) become a clear message through `withUniqueMessage`; **in use** deletes through `assertNotInUse` (both in `lib/db-errors.ts`) ("Used by N products. Deactivate it instead.").
- **Every page** has `loading.tsx` (skeleton), an empty state, and an error boundary with a retry button.

## 5. Navigation

```
Overview      Dashboard
Catalogue     Products · Categories                  (Categories: admin only; Colours on category tabs)
Sales         Orders · Leads
Content       Media (page still at /admin/media; hidden from the sidebar)
Settings      Store · Team                                         (admin only)
```

Team role: Dashboard, Products (no delete), Orders, Leads. Admin: those plus Categories, Store, Team. Media stays reachable at `/admin/media` but is not linked in the sidebar.

**Moving between related things.** Detail pages have breadcrumbs (`AdminBreadcrumbs`). Related lists open as filtered URLs built by `ROUTES.admin.productsIn({ category, brand?, quality? })` and `ROUTES.admin.ordersMatching(text)`:

| From | Link to |
|---|---|
| Categories list | Product count → that category's products; row menu → each tab, View products |
| Category page | "View products" button; Brands tab: brand name, product count and row menu → that brand's products; Qualities tab: product count and row menu → that quality's products |
| Product editor | Breadcrumb Products › category › brand › product (each step opens the filtered list) |
| Order detail | Breadcrumb Orders › order; item name → product editor (if the product still exists); "Orders from this phone"; "Open lead" (when the order is linked to an account with a lead) |
| Lead sheet | "Orders from this phone"; products in the activity → product editor |
| Dashboard | Stat cards → lists; recent orders and hot leads → their detail |

## 6. Screens

### Dashboard `/admin`
- Range switch: Last 7 days / Last 30 days (`?range=`).
- 4 stat cards: Open orders, Orders in range, New leads in range, Published products. Each links to its list.
- Two panels: Recent orders (5 rows, link to order) and Hot leads not yet followed up (5 rows, link to lead).
- Quick actions: Add product, New order.
- Fixes today's issue: a 395-line component with mixed fake and real metrics.

### Products `/admin/products`
- Toolbar: search (name or SKU) · Category · Status · Brand or Quality (options depend on category) · Sort (Shop order = default, Recently updated, Name, Price).
- Shop order is `products.sort_priority` (1 = first in its category); the shop's "Recommended" sort uses the same number. The seed numbers each category cheapest first; staff change it with "Sort priority" on the Basics tab. Add product prefills the next free number for the chosen category; taking an occupied number moves that other product to the end (max + 1).
- Columns: Image, Name (+ category · brand), Status, Variants, Price range, Updated, actions.
- The name links to the editor. Row menu: Edit, View in shop, Publish / Unpublish (confirm), Archive (confirm), Delete (admin, only if never ordered).
- Choosing a category clears the brand and quality filters. The price column is the product's whole range.
- 20 per page.

### Product editor `/admin/products/new`, `/admin/products/[id]`
Same tabs for every category. Each tab is its own form with its own Save.

| Tab | Content |
|---|---|
| Basics | Name, category (fixed after create), brand (shown only if the category has brands), description, status, sort priority, featured. Slug is generated from the name on create and never shown or edited |
| Images | Upload photos to R2 (choose or drop several; JPG, PNG, WebP, AVIF, 4 MB each, 20 max). Drag by the handle to set the sort priority (`@dnd-kit`, keyboard works too). Star = make primary. Replace a photo's file, or remove it (asks first). The first photo added becomes primary; removing the primary makes the next one primary |
| Specs | Label / value rows (e.g. Comfort: Firm, Warranty: 5 years); add / remove |
| Variants & prices | Table: Size, Quality, Thickness, Seats, Colour, MRP, Price, Active. Columns follow the category's **Variant fields** toggles (stored on the category). Active is an inline switch; Edit opens a dialog. Filter by quality and size inside the tab. "Add many" dialog: sizes × qualities × colours × thicknesses (thicknesses are a list like sizes, not a comma field). Mattresses and cots open with standard sizes (and mattress thicknesses 6 / 8) prefilled. **MRP and price per selected quality**, or **per size × thickness** when no qualities. Both required. No client mattress price sheet yet — prices stay empty for staff to fill. Skips existing rows. SKUs are made automatically. Delete: admin only, never for ordered variants |
| Add-ons | Sofas only: this product's add-ons (bed, L-shape, cup holders, center table), one price per quality. No recliners: those are products in the Recliners category |

Rules: publishing needs an active variant; the last active variant of a published product cannot be switched off; slug is unique (`-2`, `-3`… on create) and stays fixed when the name changes; "Last updated" shows the date only (there is no `updated_by` column).
Fixes today's issue: layout changes per category, range-tabbed variant grid, hidden placeholder prices.

### Categories `/admin/categories` → `/admin/categories/[id]`
- List: Name, Products, Active, actions, **Add category** (name, active, sort priority, **variant field toggles**). Slug is generated from the name on create (`name` → kebab-case, uniqueness via `-2`, `-3`…) and is never shown or edited in the admin.
- **Variant fields** (on create and on Details): Dimensions, Thickness, Seats, Colour — all off by default. Only what staff turn on appears in the product Variants tab. Colour also shows the Colours tab. Size name (King, 3-Seater…) is always available.
- Detail tabs: **Details** (name, active, order, variant fields) · **Qualities** (labelled **Ranges** on Cots) · **Brands** · **Add-ons** · **Colours** (only when Colour is on). Renaming a category does not change its slug (shop URLs and seeded category keys stay stable). Cot add-ons include **Additional storage** (one row per size; price by range).
- Admin only. Sofa add-ons live on the product (Add-ons tab). **Delete** (list menu and Details): empty custom categories only — products block delete; Mattresses / Cots / Sofas / Recliners cannot be deleted (deactivate instead).

### Colours (Category → Colours tab)

Colours only apply to categories whose variants have a colour (today: Cots), so they are managed on that category's page, not in the sidebar.
- Table + dialog form: name, hex picker, active, sort priority.

### Orders `/admin/orders`
- Toolbar: search (order number, customer name, phone) · Status · Date (7 / 30 days / all).
- Columns: Order no., Customer, Phone, Items, Total, Advance, Balance, Status, Expected delivery, Created.
- **Order detail** `/admin/orders/[id]`: customer card, items (snapshots), totals, status timeline (from history), "Change status" (select + note), advance paid, expected delivery, delivery photo URL.
- **New order** `/admin/orders/new`: customer (search existing or type name + phone), add items with a product → variant picker, add-ons, custom size; totals computed on the server.
- Done as: the address is required (the `orders` table needs it). Picking a customer from the search links the order to their account, so it shows in their My orders. The person creating the order is saved as the salesperson. Only active variants of published products can be sold; a custom size does not change the price ("the showroom will confirm"). "Change status" confirms `closed` and `issue`; the note is stored on that history row; choosing the current status does nothing. Payment and delivery (advance, expected delivery, delivery photo link, notes) is one card with its own Save. Delete (admin only, confirm) lives on the order detail header; items and status history cascade.

### Leads `/admin/leads`
- Toolbar: search (name, phone) · Intent · Assigned to · Follow-up (done / pending).
- Columns: Name, Phone, Area, Intent, Assigned to, Last seen, Follow-up. Row "…" menu: Open (sheet) · Delete (admin only, confirm).
- Row / Open opens a side sheet: details, activity timeline (events), edit intent / assignee / follow-up. Delete also in the sheet: admin only, confirm.
- Done as: the sheet is opened by `?lead=<id>` and keeps the filters and page. "Assigned to" lists admin and team members (checked on the server); `?assigned=none` shows leads nobody has. Deleting a lead removes its activity; the customer's account and orders stay.

### Media `/admin/media`
- Tabs: Gallery · Reels. Card grid: image, title, Published switch, move up / down, Edit, Delete.
- Dialog form: gallery (image URL, title, area, delivery month, product) / reel (title, cover URL, video URL, Instagram URL, tags).
- Done as: new items go last and start unpublished unless switched on in the form. Move up / down swaps with the neighbour and renumbers the list. Reel tags are comma separated: `home` shows a reel on the home page; a category or product slug shows it on that page. Team users may manage media.

### Store `/admin/settings`
- One form in three cards: Store (name, address, map link, timings) · Contact (phone, WhatsApp) · Privacy notice. One Save.
- Done as: the Save bar appears with unsaved changes. Phone is kept as typed (10–12 digits); WhatsApp is stored as digits with 91 (what `wa.me` needs). The shop shows the new details straight away.

### Team `/admin/team`
- Table: Name, Email, Role, Joined. Role select per row (admin only, confirm).
- "Add staff": search a registered customer by email, choose role.
- Blocked with a clear message: changing your own role, removing the last admin.
- Done as: "Remove access" (row menu) sets the person back to customer; they keep their shop account. Your own row shows your role read-only. "Add staff" uses the same customer search as New order (name, email or phone).
