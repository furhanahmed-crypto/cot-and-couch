-- Cot "Additional storage": one addon per size (existing pattern), prices by range tier.
-- Ideal / Optimum / Essential = low; Prime / Premium / Cushion / Royal / Cushion Back = high.
-- No schema change — data only.

-- Rename legacy King/Queen storage rows.
UPDATE "addons"
SET "name" = 'Additional storage'
WHERE "name" IN ('King size (storage)', 'Queen size (storage)');--> statement-breakpoint

-- Insert missing size rows for the cots category (idempotent).
INSERT INTO "addons" ("id", "category_id", "product_id", "name", "size_label", "sort_priority", "is_active")
SELECT gen_random_uuid(), c."id", NULL, 'Additional storage', sizes."size_label", sizes."sort_priority", true
FROM "categories" AS c
CROSS JOIN (
  VALUES
    ('King', 1),
    ('Queen', 2),
    ('Double', 3),
    ('Single', 4),
    ('Singles-Jodi', 5)
) AS sizes("size_label", "sort_priority")
WHERE c."slug" = 'cots'
  AND NOT EXISTS (
    SELECT 1
    FROM "addons" AS a
    WHERE a."category_id" = c."id"
      AND a."name" = 'Additional storage'
      AND a."size_label" = sizes."size_label"
  );--> statement-breakpoint

-- Keep storage add-ons first; push other cot add-ons after.
UPDATE "addons" AS a
SET "sort_priority" = CASE a."size_label"
  WHEN 'King' THEN 1
  WHEN 'Queen' THEN 2
  WHEN 'Double' THEN 3
  WHEN 'Single' THEN 4
  WHEN 'Singles-Jodi' THEN 5
  ELSE a."sort_priority"
END
FROM "categories" AS c
WHERE a."category_id" = c."id"
  AND c."slug" = 'cots'
  AND a."name" = 'Additional storage';--> statement-breakpoint

UPDATE "addons" AS a
SET "sort_priority" = a."sort_priority" + 10
FROM "categories" AS c
WHERE a."category_id" = c."id"
  AND c."slug" = 'cots'
  AND a."name" <> 'Additional storage'
  AND a."sort_priority" < 10;--> statement-breakpoint

-- Price every Additional storage × cot quality (insert missing, then set amounts).
INSERT INTO "addon_prices" ("addon_id", "quality_id", "price")
SELECT a."id", q."id", 0
FROM "addons" AS a
JOIN "categories" AS c ON c."id" = a."category_id"
JOIN "qualities" AS q ON q."category_id" = c."id"
WHERE c."slug" = 'cots'
  AND a."name" = 'Additional storage'
  AND a."size_label" IS NOT NULL
ON CONFLICT ("addon_id", "quality_id") DO NOTHING;--> statement-breakpoint

UPDATE "addon_prices" AS ap
SET "price" = CASE
  WHEN a."size_label" = 'King' AND q."slug" IN ('ideal-range', 'optimum-range', 'essential-range') THEN 5800
  WHEN a."size_label" = 'King' THEN 7800
  WHEN a."size_label" = 'Queen' AND q."slug" IN ('ideal-range', 'optimum-range', 'essential-range') THEN 4800
  WHEN a."size_label" = 'Queen' THEN 6800
  WHEN a."size_label" = 'Double' AND q."slug" IN ('ideal-range', 'optimum-range', 'essential-range') THEN 4000
  WHEN a."size_label" = 'Double' THEN 5800
  WHEN a."size_label" IN ('Single', 'Singles-Jodi') AND q."slug" IN ('ideal-range', 'optimum-range', 'essential-range') THEN 3500
  ELSE 4500
END
FROM "addons" AS a
JOIN "categories" AS c ON c."id" = a."category_id"
JOIN "qualities" AS q ON q."category_id" = c."id"
WHERE ap."addon_id" = a."id"
  AND ap."quality_id" = q."id"
  AND c."slug" = 'cots'
  AND a."name" = 'Additional storage'
  AND a."size_label" IN ('King', 'Queen', 'Double', 'Single', 'Singles-Jodi');
