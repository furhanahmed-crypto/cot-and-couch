# Coding rules

Simplicity first (KISS + YAGNI): the simplest, clearest code that solves the problem correctly.
A beginner should be able to read any file top to bottom and understand it.

## Principles

- **Simple over clever.** Plain `if`s, early returns, native language features. No nested ternaries.
- **No extra layers.** No wrappers, factories, generic helpers or custom hooks unless they are used in several places and make the code clearer.
- **Repetition is fine.** Copying a short, clear pattern beats a clever shared abstraction.
- **One job per function, component and file.** If you need "and" to describe it, split it.
- **Handle every state.** Loading, empty, error, invalid input and disabled states, on every screen.
- **Never swallow an error silently** unless failing is harmless (e.g. saving browse history) and a comment says so.
- Never say something works until it has been run and checked.

## File size

Keep files focused. Split by meaning (child component, service, type) when a file gets hard to read, roughly past 200 lines. Never split just to hit a number.

## Naming

| Thing | Rule | Example |
|---|---|---|
| Files, folders | kebab-case | `product-card.tsx`, `use-action-toast.ts` |
| Components, types | PascalCase noun | `ProductCard`, `CartLine` |
| Variables, functions | camelCase | `cartTotal`, `getProduct()` |
| Read functions | `get` (one) / `list` (many) | `getProductById`, `listProducts` |
| Write functions | `create` / `update` / `delete` / `set` | `createOrder`, `setProductStatus` |
| Server actions | write name + `Action` | `deleteProductAction` |
| Mappers | `to` + type | `toProductCard` |
| Booleans | `is` / `has` / `can` | `isActive`, `hasStock` |
| Zod schemas | `<thing>Schema` | `productFormSchema` |
| Hooks | `use` + camelCase | `useActionToast` |
| Constants | SCREAMING_SNAKE_CASE | `PAGE_SIZE`, `CATEGORY_SLUGS` |
| DB tables / columns | snake_case, plural tables | `product_variants.size_label` |

Use the client's words, one name per idea: **Quality**, **Size**, **Add-on**, **Recliner**, **Shortlist**. "Recliner" always means a product in the Recliners category, never an add-on.

## Where code goes

| Folder | What |
|---|---|
| `app/` | Pages, layouts, server actions (`actions.ts` next to the page) |
| `components/` | UI only. `ui/` = shadcn primitives, `shared/` = used by shop and admin |
| `services/<area>/` | All DB reads (`queries.ts`) and writes (`mutations.ts`). `admin-queries.ts` / `admin-mutations.ts` when the area also serves the shop |
| `validation/` | Zod schemas for user input, one file per area |
| `types/` | Types used in 2+ files. A type used in one file stays in that file |
| `constants/` | Fixed values: routes, category slugs, statuses with labels |
| `lib/` | Small pure helpers (format, money, pricing, slug, filters) |
| `stores/` | The one Zustand store (cart count, shortlist ids) |
| `hooks/` | React hooks used in several places |

Imports: `@/…` across folders, `./…` inside the same folder. Named exports only (Next.js pages and layouts are the exception).

## The patterns to copy

**Server action** (always these steps, in this order):

```ts
export async function deleteBrandAction(id: string): Promise<ActionResult> {
  const parsed = idSchema.safeParse(id);              // 1. validate
  if (!parsed.success) return validationError(parsed.error);
  try {
    await requireStaff("admin");                      // 2. who
    await deleteBrand(parsed.data);                   // 3. service
  } catch (error) {
    return toActionError(error, "Could not delete the brand"); // 4. safe error
  }
  refresh();                                          // 5. revalidate
  return actionOk();
}
```

**Client mutation**: always through `useActionToast` (loading, then success or error toast; field errors go to the form).

```ts
const { run, isPending } = useActionToast();
run(() => deleteBrandAction(id), { loading: "Deleting brand…", success: "Brand deleted", error: "Could not delete the brand" });
```

**Service**: plain Drizzle queries that return a typed result. Expected problems throw `AppError("Clear message")`.
Duplicates use `withUniqueMessage`, deletes of things still in use use `assertNotInUse` (`lib/db-errors.ts`).

## TypeScript and validation

- Strict mode. No `any`. Avoid `as` casts.
- Type every exported function's inputs and output.
- DB row types come from Drizzle (`types/db.ts`), form types from Zod (`z.infer`). Never hand-write the same shape twice.
- Validate every action input with Zod. Messages are short and human ("Price must be more than 0").
- Never show raw DB errors in the UI: `toActionError` logs them and returns a safe message.

## Money

- Stored as `numeric(12,2)` rupees; Drizzle returns strings. Convert once with `toRupees()` (`lib/money.ts`).
- All client prices are whole rupees.

## UI

- Follow [DESIGN.md](./DESIGN.md). Use tokens from `globals.css`, not raw hex.
- Use shadcn components, including `Select` instead of `<select>`.
- Mobile first (works from 310px wide). Light theme by default.
- Accessible labels, keyboard use and visible focus. Respect reduced motion.

## Next.js

- Read `node_modules/next/dist/docs/` before using a Next API: this version has breaking changes (e.g. `proxy.ts`).
- Pages are server components. `"use client"` only on the component that needs state or events.
- Filters, search, sort and page live in the URL so pages are shareable.

## Security

- Never commit secrets or real credentials.
- Check auth and role on the server, never only in the UI. Authorise by `profile.id` and `role`.

## Done means

- [ ] `bun run lint`, `bun run test` and `bun run build` pass.
- [ ] Checked in the browser (phone and desktop width).
- [ ] Docs updated if behaviour changed.
