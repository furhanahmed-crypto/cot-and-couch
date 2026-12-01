import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { brands, categories, products, qualities } from "@/db/schema";
import type { OptionItem, ProductFilterOptions } from "@/types/admin-products";

/** Brand and quality filters only make sense once a category is chosen. */
export async function getProductFilterOptions(categoryId: string | null): Promise<ProductFilterOptions> {
  const [categoryRows, brandRows, qualityRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortPriority)),
    categoryId
      ? db.select({ id: brands.id, name: brands.name }).from(brands).where(eq(brands.categoryId, categoryId)).orderBy(asc(brands.sortPriority))
      : Promise.resolve([]),
    categoryId
      ? db.select({ id: qualities.id, name: qualities.name }).from(qualities).where(eq(qualities.categoryId, categoryId)).orderBy(asc(qualities.sortPriority))
      : Promise.resolve([]),
  ]);
  return { categories: categoryRows, brands: brandRows, qualities: qualityRows };
}

/** Choices for the "Add product" form: categories and their brands. */
export async function getNewProductChoices() {
  const [categoryRows, brandRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortPriority)),
    db
      .select({ id: brands.id, name: brands.name, categoryId: brands.categoryId })
      .from(brands)
      .where(eq(brands.isActive, true))
      .orderBy(asc(brands.sortPriority)),
  ]);
  const brandsByCategory: Record<string, { id: string; name: string }[]> = {};
  for (const brand of brandRows) {
    brandsByCategory[brand.categoryId] = [...(brandsByCategory[brand.categoryId] ?? []), { id: brand.id, name: brand.name }];
  }
  return { categories: categoryRows, brandsByCategory };
}

/** Published products, "Category · Name", for pickers (order items, gallery photos). */
export async function listPublishedProductOptions(): Promise<OptionItem[]> {
  const rows = await db
    .select({ id: products.id, name: products.name, categoryName: categories.name })
    .from(products)
    .innerJoin(categories, eq(categories.id, products.categoryId))
    .where(eq(products.status, "published"))
    .orderBy(asc(categories.sortPriority), asc(products.name));
  return rows.map((row) => ({ id: row.id, name: `${row.categoryName} · ${row.name}` }));
}
