-- MRP is required on every variant (was optional for sheets with no Single MRP).
UPDATE "product_variants" SET "mrp" = "price" WHERE "mrp" IS NULL;--> statement-breakpoint
ALTER TABLE "product_variants" ALTER COLUMN "mrp" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "product_variants" DROP CONSTRAINT "product_variants_mrp_check";--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_mrp_check" CHECK ("mrp" >= "price");
