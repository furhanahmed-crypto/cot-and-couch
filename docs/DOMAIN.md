# Domains

## Now (temporary)

| What | Address | Where it is set |
|---|---|---|
| Website | `https://cot-and-couch.vercel.app` | Vercel project domain. `NEXT_PUBLIC_SITE_URL` in Vercel |
| Product photos (R2 bucket `cot-and-couch-images`) | `https://pub-….r2.dev` (the bucket's Public Development URL) | `R2_PUBLIC_URL` in `.env.local` and in Vercel |

The photos cannot use the Vercel domain. An R2 custom domain must be a domain whose DNS is on the same Cloudflare account, and `*.vercel.app` belongs to Vercel. So, until the client has a real domain, photos are served from the bucket's r2.dev address.

The r2.dev address is rate-limited and has no Cloudflare caching. It is fine for building and testing, not for launch.

## When the real domain arrives

The example below uses `cotandcouch.in`. Use the real name. Do the steps in this order.

### 1. Put the domain on Cloudflare

Cloudflare dashboard → **Add a domain** → change the nameservers at the registrar to the two Cloudflare gives. Wait until the domain shows **Active**.

### 2. Website → real domain (Vercel)

1. Vercel → Project → **Settings → Domains** → add `cotandcouch.in` and `www.cotandcouch.in`. Pick one as primary; the other redirects to it.
2. In Cloudflare DNS add the records Vercel shows (A record for the root, CNAME `www` → `cname.vercel-dns.com`). Set them to **DNS only** (grey cloud), as Vercel asks.
3. Vercel → **Environment Variables**: set `NEXT_PUBLIC_SITE_URL=https://cotandcouch.in` (no slash at the end). Redeploy: the value is built into the pages (canonical links, share images, `metadataBase` in `src/app/layout.tsx` via `brand.config.ts`).
4. Neon console → the project → **Auth** → add `https://cotandcouch.in` (and `www` if used) to the allowed / trusted domains, so sign-in works on the new address. Keep the `vercel.app` address while testing.

### 3. Photos → images subdomain (R2)

1. Cloudflare → R2 → bucket `cot-and-couch-images` → **Settings → Custom Domains → Add** → `images.cotandcouch.in`. Cloudflare creates the DNS record itself.
2. Set `R2_PUBLIC_URL=https://images.cotandcouch.in` in `.env.local` and in Vercel. Redeploy (`next.config.ts` reads it at build time to allow the image host). Restart `bun dev` locally.
3. **Rewrite the photo links already saved in the database.** Each uploaded photo's full URL is stored, so old photos still point at r2.dev. They also could not be deleted from R2 any more: `services/storage/r2.ts` only deletes files under the current `R2_PUBLIC_URL`. Run once in the Neon SQL editor, with the real old and new addresses:

   ```sql
   UPDATE product_images
   SET url = replace(url, 'https://pub-OLD.r2.dev/', 'https://images.cotandcouch.in/')
   WHERE url LIKE 'https://pub-OLD.r2.dev/%';

   UPDATE media
   SET image_url = replace(image_url, 'https://pub-OLD.r2.dev/', 'https://images.cotandcouch.in/')
   WHERE image_url LIKE 'https://pub-OLD.r2.dev/%';
   ```

   The files themselves stay where they are: both addresses serve the same bucket.
4. Check a product page shows its photos, then R2 → Settings → **Public Development URL → Disable**.

### 4. Other places that name the domain

| Place | Change |
|---|---|
| `.env.example` | Example values for `NEXT_PUBLIC_SITE_URL` and `R2_PUBLIC_URL` (comments only) |
| `src/services/storage/r2.ts` | Comment with an example `R2_PUBLIC_URL` (comment only) |
| `SEED_STAFF_EMAILS` default in `docs/DATABASE.md` (`test@cotandcouch.com`) | Only if staff emails move to the real domain |
| Admin → Store | Nothing names the website, but check the map and WhatsApp links still open |
| Search engines | After launch, add the domain to Google Search Console and submit the home page |

### Checklist

- [ ] Domain active on Cloudflare
- [ ] Vercel domains added, DNS records in Cloudflare (DNS only)
- [ ] `NEXT_PUBLIC_SITE_URL` set in Vercel, redeployed
- [ ] Neon Auth allows the new domain; sign-in and sign-up tested on it
- [ ] R2 custom domain `images.…` added
- [ ] `R2_PUBLIC_URL` set in `.env.local` and Vercel, redeployed
- [ ] Photo URLs rewritten in `product_images` and `media`
- [ ] Product pages show photos; deleting a photo in admin removes it
- [ ] r2.dev Public Development URL disabled
