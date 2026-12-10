import { and, count, countDistinct, eq, ne } from "drizzle-orm";
import type { z } from "zod";
import { CATEGORY_SLUGS } from "@/constants/categories";
import { db } from "@/db";
import { addons, brands, categories, productVariants, products, qualities } from "@/db/schema";
import { AppError } from "@/lib/action-result";
import { assertNotInUse, withUniqueMessage } from "@/lib/db-errors";
import { makeUniqueSlug, toSlug } from "@/lib/slug";
import type {
  brandFormSchema,
  categoryFormSchema,
  qualityFormSchema,
} from "@/validation/catalogue";

const SHOP_CATEGORY_SLUGS = new Set<string>(Object.values(CATEGORY_SLUGS));

type CategoryData = z.output<typeof categoryFormSchema>;
type QualityData = z.output<typeof qualityFormSchema>;
type BrandData = z.output<typeof brandFormSchema>;

/** Name, active, order, and variant field flags. Slug stays fixed after create (shop URLs and code key off it). */
export async function updateCategory(id: string, data: CategoryData): Promise<void> {
  await db.update(categories).set(data).where(eq(categories.id, id));
}

/** New category. Slug is built from the name; duplicates get -2, -3… */
export async function createCategory(data: CategoryData): Promise<void> {
  const rows = await db.select({ slug: categories.slug }).from(categories);
  const baseSlug = toSlug(data.name);
  if (!baseSlug) throw new AppError("Enter a name with letters or numbers");
  const slug = makeUniqueSlug(baseSlug, rows.map((row) => row.slug));
  await withUniqueMessage(
    () =>
      db.insert(categories).values({
        name: data.name,
        slug,
        isActive: data.isActive,
        sortPriority: data.sortPriority,
        useDimensions: data.useDimensions,
        useThickness: data.useThickness,
        useSeats: data.useSeats,
        useColour: data.useColour,
      }),
    "A category with that name already exists",
  );
}

/**
 * Removes an empty category and its unused qualities, brands and add-ons.
 * Seeded shop categories (mattresses, cots, sofas, recliners) and any category with products stay.
 */
export async function deleteCategory(id: string): Promise<void> {
  const [category] = await db.select({ slug: categories.slug }).from(categories).where(eq(categories.id, id));
  if (!category) throw new AppError("This category no longer exists");
  if (SHOP_CATEGORY_SLUGS.has(category.slug)) {
    throw new AppError("This category is built into the shop. Deactivate it instead.");
  }
  const [row] = await db.select({ total: count() }).from(products).where(eq(products.categoryId, id));
  assertNotInUse(row?.total ?? 0);
  await db.batch([
    db.delete(addons).where(eq(addons.categoryId, id)),
    db.delete(brands).where(eq(brands.categoryId, id)),
    db.delete(qualities).where(eq(qualities.categoryId, id)),
    db.delete(categories).where(eq(categories.id, id)),
  ]);
}

/** A slug from the name that no other row in this category uses. */
async function pickSlug(table: typeof qualities | typeof brands, categoryId: string, name: string, ownId?: string) {
  const ownFilter = ownId ? ne(table.id, ownId) : undefined;
  const rows = await db.select({ slug: table.slug }).from(table).where(and(eq(table.categoryId, categoryId), ownFilter));
  return makeUniqueSlug(toSlug(name), rows.map((row) => row.slug));
}

export async function createQuality(data: QualityData): Promise<void> {
  const slug = await pickSlug(qualities, data.categoryId, data.name);
  await db.insert(qualities).values({ ...data, slug });
}

/** The category of a quality never changes. */
export async function updateQuality(id: string, data: QualityData): Promise<void> {
  const { categoryId, ...changes } = data;
  const slug = await pickSlug(qualities, categoryId, data.name, id);
  await db.update(qualities).set({ ...changes, slug }).where(eq(qualities.id, id));
}

export async function deleteQuality(id: string): Promise<void> {
  const [row] = await db
    .select({ total: countDistinct(productVariants.productId) })
    .from(productVariants)
    .where(eq(productVariants.qualityId, id));
  assertNotInUse(row?.total ?? 0);
  await db.delete(qualities).where(eq(qualities.id, id));
}

export async function createBrand(data: BrandData): Promise<void> {
  const slug = await pickSlug(brands, data.categoryId, data.name);
  await db.insert(brands).values({ ...data, slug });
}

export async function updateBrand(id: string, data: BrandData): Promise<void> {
  const { categoryId, ...changes } = data;
  const slug = await pickSlug(brands, categoryId, data.name, id);
  await db.update(brands).set({ ...changes, slug }).where(eq(brands.id, id));
}

export async function deleteBrand(id: string): Promise<void> {
  const [row] = await db.select({ total: count() }).from(products).where(eq(products.brandId, id));
  assertNotInUse(row?.total ?? 0);
  await db.delete(brands).where(eq(brands.id, id));
}
