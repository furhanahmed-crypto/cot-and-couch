# Design

A calm, premium furniture showroom. Photography first, plenty of space, clear prices in INR.
The current theme is final: do not change colours or fonts.

## Colours

| Token | Hex | Use |
|---|---|---|
| Cream | `#F6F1EB` | Page background (light) |
| Sand | `#EBDED1` | Muted surfaces |
| Espresso | `#3E2723` | Brand, text, admin sidebar |
| Terracotta | `#D47C4A` | Accents, prices, focus rings |
| White | `#FFFFFF` | Cards, modals |

- Defined in `src/app/globals.css`. Aliases: `--ink` = espresso, `--brass` = terracotta, `--stone` = cream.
- Dark mode: near-black surfaces (`#0c0a09`), cream text, terracotta accents.
- No green, teal or purple. No loud gradients.
- Body text must meet WCAG AA contrast. Terracotta is for short emphasis only.

## Fonts

| Role | Font |
|---|---|
| Headings | Fraunces (500–700) |
| UI and body | Figtree (400–600) |

Loaded with `next/font/google` in the root layout as `--font-display` and `--font-sans`.

## Layout

- Content width `max-w-7xl`, centered.
- Shop grid: 2 columns on mobile, 3–4 on desktop.
- Admin: light sidebar (white fading to sand) with the current page as an elevated espresso pill; content on cream; lists use `DirectoryTable` with a ⋯ menu per row.

## Components and motion

- Use shadcn primitives from `src/components/ui/`.
- Buttons, tabs and option chips are "elevated" (`btn-elevated` + `btn-primary` / `btn-secondary` / `btn-outline` / `btn-destructive` in `globals.css`): a soft gradient face, a slightly darker border, an inner highlight and a low shadow. Inputs, textareas and select triggers keep the plain shadcn style; menus use `surface-overlay`. Active tabs and segmented switches use the primary button look.
- Icons: `lucide-react`, 16–20px.
- Light hover motion only (scale ≤ 1.02). Respect `prefers-reduced-motion`.
- Theme toggle: circle view-transition from the button (850ms, DayFlow-style). Instant when reduced motion or no View Transitions API.
- Product images need alt text (product name).
- Shop floating actions: Contact + WhatsApp fixed bottom-right on every shop page.
