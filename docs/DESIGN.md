# Design

A calm, premium furniture showroom. Photography first, plenty of space, clear prices in INR.
Colours follow Cot & Couch Instagram: creamy surfaces, deep brown text, burnt-orange actions.

## Colours

| Token | Hex | Use |
|---|---|---|
| Cream | `#FFF8F0` | Page background (light) |
| Sand | `#F0E2D4` | Muted / secondary surfaces |
| Ink | `#3A2418` | Body and heading text |
| Terracotta | `#C65D2E` | Primary buttons, active nav, focus rings, accents |
| White | `#FFFFFF` | Cards, modals |

- Defined in `src/app/globals.css`. Aliases: `--ink` = text brown, `--brass` = terracotta, `--stone` = cream.
- Light mode: cream page, white cards, terracotta CTAs (not coffee-brown buttons).
- Dark mode: warm near-black (`#16110E`), cream text, brighter terracotta (`#E07840`) for CTAs.
- Cinema bands (Featured + footer): deep orange (`#B34718` / dark `#8F3612`), not espresso; glow is a lighter primary tint.
- No green, teal or purple. No loud gradients on the UI chrome.
- Body text must meet WCAG AA contrast. Terracotta is for actions and short emphasis.

## Fonts

| Role | Font |
|---|---|
| Headings | Fraunces (500–700) |
| UI and body | Figtree (400–600) |

Loaded with `next/font/google` in the root layout as `--font-display` and `--font-sans`.

## Layout

- Content width `max-w-7xl`, centered.
- Shop grid: 2 columns on mobile, 3–4 on desktop.
- Admin: cream sidebar with the current page as an elevated terracotta pill; content on cream; lists use `DirectoryTable` with a ⋯ menu per row.

## Components and motion

- Use shadcn primitives from `src/components/ui/`.
- Buttons, tabs and option chips are "elevated" (`btn-elevated` + `btn-primary` / `btn-secondary` / `btn-outline` / `btn-destructive` in `globals.css`): a soft gradient face, a slightly darker border, an inner highlight and a low shadow. Inputs, textareas and select triggers keep the plain shadcn style; menus use `surface-overlay`. Active tabs and segmented switches use the primary button look.
- Icons: `lucide-react`, 16–20px.
- Light hover motion only (scale ≤ 1.02). Respect `prefers-reduced-motion`.
- Theme toggle: circle view-transition from the button (850ms, DayFlow-style). Instant when reduced motion or no View Transitions API.
- Product images need alt text (product name).
- Shop floating actions: Contact + WhatsApp fixed bottom-right on every shop page.
