-- Collections are no longer used.
DROP TABLE "product_collections";
--> statement-breakpoint
DROP TABLE "collections";
--> statement-breakpoint
-- Display order columns are called "priority": lower shows first (1, 2, 3…).
ALTER TABLE "categories" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "brands" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "qualities" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "colours" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "products" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "product_images" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "product_specs" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "product_variants" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "addons" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "order_items" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER TABLE "media" RENAME COLUMN "sort_order" TO "priority";
--> statement-breakpoint
ALTER INDEX "product_images_product_sort_idx" RENAME TO "product_images_product_priority_idx";
--> statement-breakpoint
ALTER INDEX "media_type_published_sort_idx" RENAME TO "media_type_published_priority_idx";
--> statement-breakpoint
-- One primary photo per product (shown on cards and first in the gallery).
ALTER TABLE "product_images" ADD COLUMN "is_primary" boolean DEFAULT false NOT NULL;
--> statement-breakpoint
CREATE UNIQUE INDEX "product_images_one_primary_idx" ON "product_images" USING btree ("product_id") WHERE "product_images"."is_primary";
