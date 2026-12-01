import { eq } from "drizzle-orm";
import type { z } from "zod";
import { db } from "@/db";
import { productSpecs } from "@/db/schema";
import type { productSpecsSchema } from "@/validation/products";

type SpecsData = z.output<typeof productSpecsSchema>;

/** Replaces all specs in list order, in one transaction. */
export async function saveProductSpecs({ productId, specs }: SpecsData): Promise<void> {
  const clear = db.delete(productSpecs).where(eq(productSpecs.productId, productId));
  if (!specs.length) {
    await clear;
    return;
  }
  const rows = specs.map((spec, index) => ({ productId, label: spec.label, value: spec.value, sortPriority: index + 1 }));
  await db.batch([clear, db.insert(productSpecs).values(rows)]);
}
