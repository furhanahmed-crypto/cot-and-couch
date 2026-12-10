-- Sheet row "3+1+1 / 3+2" is one price; shop needs two selectable models.
-- Rename existing rows in place (keeps order FKs), then insert the sibling "3+2" variant.

-- Make room for the new row after each combined variant.
UPDATE "product_variants" AS pv
SET "sort_priority" = pv."sort_priority" + 1
FROM "product_variants" AS combined
WHERE combined."size_label" = '3+1+1 / 3+2'
  AND pv."product_id" = combined."product_id"
  AND pv."sort_priority" > combined."sort_priority";--> statement-breakpoint

INSERT INTO "product_variants" (
  "id", "product_id", "sku", "size_label", "seats", "quality_id", "colour_id",
  "mrp", "price", "is_active", "sort_priority"
)
SELECT
  gen_random_uuid(),
  combined."product_id",
  regexp_replace(combined."sku", '-3-1-1-3-2$', '-3-2'),
  '3+2',
  combined."seats",
  combined."quality_id",
  combined."colour_id",
  combined."mrp",
  combined."price",
  combined."is_active",
  combined."sort_priority" + 1
FROM "product_variants" AS combined
WHERE combined."size_label" = '3+1+1 / 3+2';--> statement-breakpoint

UPDATE "product_variants"
SET
  "size_label" = '3+1+1',
  "sku" = regexp_replace("sku", '-3-1-1-3-2$', '-3-1-1')
WHERE "size_label" = '3+1+1 / 3+2';
