/**
 * Brings an existing database's Recliners up to date without clearing anything
 * (a fresh `db:seed` already has all of it). Safe to run any number of times.
 *
 * Run after migration 0003 (`bun run db:migrate`), which removes every recliner add-on from sofas.
 *
 * 1. Creates the Recliners category if it is missing, last in the shop menu.
 * 2. Adds each recliner product from src/db/seed/data/recliners.ts whose slug is not there yet,
 *    after the category's existing products.
 * 3. Updates sofa descriptions that still mention recliners, only where staff have not edited them.
 *
 * Run: bun --env-file=.env.local scripts/add-recliners.ts
 */
import { and, count, eq, inArray, max } from "drizzle-orm";
import { CATEGORY_SLUGS } from "@/constants/categories";
import * as schema from "@/db/schema";
import { RECLINER_PRODUCTS } from "@/db/seed/data/recliners";
import { SOFA_DESCRIPTIONS } from "@/db/seed/data/descriptions";
import { db } from "@/db/seed/db";
import { newId } from "@/db/seed/helpers";
import { seedRecliners } from "@/db/seed/recliners";

/** Earlier seed descriptions that mentioned recliners. Each is replaced only if still unchanged. */
const OLD_SOFA_DESCRIPTIONS: Record<string, string> = {
  "affordable-sofa":
    "A full five-seat set or a single three-seater at an everyday price. Add a recliner, a pull-out bed or an L-shaped corner.",
  "premium-sofa":
    "Firmer seating and richer fabrics than our everyday range. Comes as a 3+1+1 set or a 3-seater, with recliner and bed options.",
  "luxury-high-back":
    "Tall backrests that support your head and neck. Add recliners seat by seat, or centre cup holders for movie nights.",
  "premium-luxury-high-back":
    "Our high-back set in premium fabric and finish. Pair it with recliners or a matching centre table.",
};

async function findOrCreateCategory(): Promise<{ id: string; isNew: boolean }> {
  const [existing] = await db.select({ id: schema.categories.id }).from(schema.categories).where(eq(schema.categories.slug, CATEGORY_SLUGS.recliners));
  if (existing) return { id: existing.id, isNew: false };
  const [{ last }] = await db.select({ last: max(schema.categories.sortPriority) }).from(schema.categories);
  const id = newId();
  await db.insert(schema.categories).values({
    id,
    name: "Recliners",
    slug: CATEGORY_SLUGS.recliners,
    sortPriority: (last ?? 0) + 1,
    useDimensions: false,
    useThickness: false,
    useSeats: false,
    useColour: false,
  });
  return { id, isNew: true };
}

async function addMissingProducts(categoryId: string): Promise<string[]> {
  const slugs = RECLINER_PRODUCTS.map((product) => product.slug);
  const existing = await db.select({ slug: schema.products.slug }).from(schema.products).where(inArray(schema.products.slug, slugs));
  const missing = RECLINER_PRODUCTS.filter((product) => !existing.some((row) => row.slug === product.slug));
  if (!missing.length) return [];
  const [{ total }] = await db.select({ total: count() }).from(schema.products).where(eq(schema.products.categoryId, categoryId));
  await seedRecliners(categoryId, { products: missing, featureFirst: false, sortOffset: total });
  return missing.map((product) => product.name);
}

async function refreshSofaDescriptions(): Promise<number> {
  let updatedCount = 0;
  for (const [slug, oldText] of Object.entries(OLD_SOFA_DESCRIPTIONS)) {
    const updated = await db
      .update(schema.products)
      .set({ description: SOFA_DESCRIPTIONS[slug] })
      .where(and(eq(schema.products.slug, slug), eq(schema.products.description, oldText)))
      .returning({ id: schema.products.id });
    updatedCount += updated.length;
  }
  return updatedCount;
}

async function main() {
  const category = await findOrCreateCategory();
  const added = await addMissingProducts(category.id).catch(async (error: unknown) => {
    // Remove a category this run created, so the script can simply be run again.
    if (category.isNew) await db.delete(schema.categories).where(eq(schema.categories.id, category.id));
    throw error;
  });
  const descriptions = await refreshSofaDescriptions();
  console.log(
    `Recliners category ${category.isNew ? "created" : "already there"}. ` +
      `Added: ${added.length ? added.join(", ") : "nothing"}. Updated ${descriptions} sofa descriptions.`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
