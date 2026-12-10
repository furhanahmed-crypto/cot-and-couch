-- Explicit variant axes per category (admin toggles). Defaults false for new rows.
-- Backfill matches the old slug map in constants/categories.ts.
ALTER TABLE "categories" ADD COLUMN "use_dimensions" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "use_thickness" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "use_seats" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "use_colour" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "categories" SET "use_dimensions" = true, "use_thickness" = true WHERE "slug" = 'mattresses';--> statement-breakpoint
UPDATE "categories" SET "use_dimensions" = true, "use_colour" = true WHERE "slug" = 'cots';--> statement-breakpoint
UPDATE "categories" SET "use_seats" = true WHERE "slug" = 'sofas';
-- recliners and any other rows stay all false (size label only)
