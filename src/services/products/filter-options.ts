import { asc, eq, max } from "drizzle-orm";
import { db } from "@/db";
import { brands, categories, products, qualities } from "@/db/schema";
import type { OptionItem, ProductFilterOptions } from "@/types/admin-products";

/** Brand and quality filters only make sense once a category is chosen. */
export async function getProductFilterOptions(categoryId: string | null): Promise<ProductFilterOptions> {
  const [categoryRows, brandRows, qualityRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name, slug: categories.slug }).from(categories).orderBy(asc(categories.sortPriority)),
    categoryId
      ? db.select({ id: brands.id, name: brands.name }).from(brands).where(eq(brands.categoryId, categoryId)).orderBy(asc(brands.sortPriority))
      : Promise.resolve([]),
    categoryId
      ? db.select({ id: qualities.id, name: qualities.name }).from(qualities).where(eq(qualities.categoryId, categoryId)).orderBy(asc(qualities.sortPriority))
      : Promise.resolve([]),
  ]);
  return {
    categories: categoryRows.map(({ id, name }) => ({ id, name })),
    brands: brandRows,
    qualities: qualityRows,
    categorySlug: categoryRows.find((row) => row.id === categoryId)?.slug ?? null,
  };
}

/** Choices for the "Add product" form: categories, brands, and the next sort slot per category. */
export async function getNewProductChoices() {
  const [categoryRows, brandRows, sortRows] = await Promise.all([
    db.select({ id: categories.id, name: categories.name }).from(categories).orderBy(asc(categories.sortPriority)),
    db
      .select({ id: brands.id, name: brands.name, categoryId: brands.categoryId })
      .from(brands)
      .where(eq(brands.isActive, true))
      .orderBy(asc(brands.sortPriority)),
    db.select({ categoryId: products.categoryId, last: max(products.sortPriority) }).from(products).groupBy(products.categoryId),
  ]);
  const brandsByCategory: Record<string, { id: string; name: string }[]> = {};
  for (const brand of brandRows) {
    brandsByCategory[brand.categoryId] = [...(brandsByCategory[brand.categoryId] ?? []), { id: brand.id, name: brand.name }];
  }
  const lastByCategory = new Map(sortRows.map((row) => [row.categoryId, row.last ?? 0]));
  const nextSortByCategory: Record<string, number> = {};
  for (const category of categoryRows) {
    nextSortByCategory[category.id] = (lastByCategory.get(category.id) ?? 0) + 1;
  }
  return { categories: categoryRows, brandsByCategory, nextSortByCategory };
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
