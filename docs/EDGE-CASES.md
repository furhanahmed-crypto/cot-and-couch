# Edge cases

Each case says what must happen. Check the related cases in tests or the browser before changing that area.

## Prices and variants
- MRP lower than price, price 0 or negative → rejected (Zod + DB check).
- MRP and price are both required on every variant. Missing MRP → rejected. When MRP equals price, the shop shows no strike-through or discount badge.
- Sort priority collide on create/edit → the product that already has that number moves to max+1 in the same category; the saved product keeps the chosen number.
- Two variants with the same size + thickness + quality + colour → blocked by the unique constraint; admin sees "This variant already exists".
- Quality, brand or colour renamed → nothing breaks (everything joins by id).
- Product with no active variants → cannot be published ("Add at least one active variant first"); the last active variant of a published product cannot be switched off or deleted.
- PDP quality switch where the chosen size does not exist in that quality → option shown disabled, not hidden.

## Add-ons
- Add-on with no price for the chosen quality → not offered.
- Add-on limited to a size (Additional storage per size) → hidden for other sizes and rejected by the server.
- Add-ons have one price per quality, never per seat. A customer who wants recliner seats on a High Back sofa adds the High Back Recliner Seat (Recliners) to the cart, quantity = seats.
- Add-on deactivated while in a cart → removed from the cart line with a notice.

## Cart and wishlist
- Variant deactivated or product unpublished while in a cart → line shows "No longer available"; it is not counted in totals.
- Price changed after adding → cart always shows the current price (no stored price).
- Quantity outside 1–20 → rejected.
- Custom size: both length and width, whole inches, 24–96 → else rejected.
- Same product wishlisted twice → ignored (unique constraint), no error toast.
- Logged-out user → wishlist / cart buttons send to `/login` and return afterwards.

## Orders
- Product or variant deleted later → order still shows the snapshot name, SKU, size, quality, colour and prices.
- Advance paid more than subtotal → rejected.
- Order with no items → cannot be created.
- Status change → history row written by trigger with who changed it; changing to the same status does nothing.
- Totals are computed on the server only; client totals are display only.
- Add-on not offered for the chosen variant (other category, other size, no price for the quality, inactive) → order rejected, like the cart.
- Variant switched off or product unpublished while the "New order" form is open → order rejected with "An item is no longer available".
- Lead assigned to someone who is not admin or team → rejected ("Choose a team member").

## Admin data
- Delete category / quality / brand / colour that is in use → blocked with "Used by N products. Deactivate it instead."
- Delete Mattresses / Cots / Sofas / Recliners → blocked ("built into the shop"); deactivate instead. Empty custom categories delete with their unused qualities, brands and add-ons.
- Delete product that appears in an order → blocked; archive instead.
- New product name that would collide on slug → create gets `name-2`, `name-3`… automatically. Renaming an existing product does not change its slug (shop URLs stay stable). Race on create still surfaces as "Another product already uses that link…".
- Photo upload: wrong type or over 4 MB → refused before upload; more than 20 photos → refused; storage not set up → "Image storage is not set up yet"; upload stored but DB save fails → the file is deleted again.
- Photo order changed by someone else meanwhile (photo added or removed) → reorder refused, "Reload and try again"; the screen puts the old order back.
- Two staff editing the same product → last save wins; editor shows "Last updated <date>" (no `updated_by` column, so no name).
- Leaving an editor with unsaved changes → the save bar shows "Unsaved changes" and the browser warns on close / reload (Next has no in-app route guard).
- Double click on Save → second click ignored (button disabled while pending).

## Staff and auth
- Non-staff opening `/admin/*` → redirected to `/` before anything renders.
- Team user calling an admin-only action directly → action returns "Not allowed"; button not shown in the UI either.
- Changing your own role or removing the last admin → blocked ("You cannot change your own role", "Keep at least one admin").
- Staff access removed → the person becomes a customer again and keeps their shop account.
- Session expired mid-action → action returns "Please sign in again"; toast links to `/login`.

## Lists and URLs
- Unknown or invalid `?status=`, `?page=` etc. → ignored, default used (Zod `catch`).
- Page past the end → last page shown.
- Search with `%` or `_` → escaped before `ilike`.
- Empty results → empty state with "Clear filters".
- Long names → truncated with full text in a tooltip.

## Formatting
- Money: `₹1,23,456` (Indian grouping), whole rupees.
- Dates: shown in IST (`Asia/Kolkata`), stored in UTC.
- Phone: 10-digit Indian mobile, stored digits only, shown as `98765 43210`.
- Missing image → neutral placeholder, never a broken image icon.
