-- "priority" is renamed to "sort_priority": lower shows first (1, 2, 3…).
ALTER TABLE "categories" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "brands" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "qualities" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "colours" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "products" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "product_images" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "product_specs" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "product_variants" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "addons" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "order_items" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER TABLE "media" RENAME COLUMN "priority" TO "sort_priority";
--> statement-breakpoint
ALTER INDEX "product_images_product_priority_idx" RENAME TO "product_images_product_sort_priority_idx";
--> statement-breakpoint
ALTER INDEX "media_type_published_priority_idx" RENAME TO "media_type_published_sort_priority_idx";
