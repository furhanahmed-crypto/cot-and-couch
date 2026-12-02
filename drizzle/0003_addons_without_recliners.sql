-- Recliners are products of their own (Recliners category), never sofa add-ons.
-- Recliner add-ons are removed: their prices and cart picks go with them (cascade);
-- past orders keep the add-on name and price (order_item_addons.addon_id is set null).
DELETE FROM "addons" WHERE "kind" = 'recliner';
--> statement-breakpoint
-- Every add-on now has one fixed price per quality, so the kind and price unit go.
ALTER TABLE "addons" DROP COLUMN "kind";--> statement-breakpoint
ALTER TABLE "addons" DROP COLUMN "price_unit";--> statement-breakpoint
ALTER TABLE "order_item_addons" DROP COLUMN "price_unit";--> statement-breakpoint
DROP TYPE "public"."addon_kind";--> statement-breakpoint
DROP TYPE "public"."price_unit";
