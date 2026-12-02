# Docs

| Path | Purpose |
|---|---|
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Stack, folders, catalogue, auth, commands, key decisions. Start here |
| [RULES.md](./RULES.md) | Coding rules and the patterns to copy |
| [DESIGN.md](./DESIGN.md) | Colours, fonts, UI rules |
| [DATABASE.md](./DATABASE.md) | Tables, keys, indexes, triggers, seed |
| [ADMIN-UX.md](./ADMIN-UX.md) | Admin layout, shared components, feedback rules, every screen |
| [EDGE-CASES.md](./EDGE-CASES.md) | What must happen in each tricky case |
| [DOMAIN.md](./DOMAIN.md) | Current addresses (vercel.app, r2.dev) and every step for moving to the real domain |
| [client/](./client/) | Original client files (requirements, price lists). Source of truth |
| [pricelist/](./pricelist/) | Clean price lists, HTML with a printed PDF each: sofa, recliner and cot (from client files), mattress (demo data) |

## Open questions for the client

1. Range 7 and Range 8 cots are on no client sheet, so they are not seeded. OK?
2. Cushion Back Range: what do "Premium 2,800 / Royal 6,800 / Heavy cushion 6,800 extra" mean? (Seeded as add-ons on that cot, named as on the sheet.)
3. 78-inch sizes: the sheets give only the extra on the discounted price, so they are seeded with no MRP. OK, or base MRP + extra?
4. Mattress prices: wait for the client sheet, or launch with the demo prices?
5. Product photos: none are loaded yet (the shop shows "Photo coming soon"). Fill the `R2_*` settings (see `.env.example`), then upload in Admin → Products → Images.
6. Reviews on the home page are samples and are hidden in production until real ones replace them (`constants/home-content.ts`).
