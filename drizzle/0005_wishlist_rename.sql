-- Shortlist → Wishlist (table, constraints, lead event enum). Data preserved.
ALTER TABLE "shortlist_items" RENAME TO "wishlist_items";--> statement-breakpoint
ALTER INDEX "shortlist_items_product_id_idx" RENAME TO "wishlist_items_product_id_idx";--> statement-breakpoint
ALTER TABLE "wishlist_items" RENAME CONSTRAINT "shortlist_items_profile_product_key" TO "wishlist_items_profile_product_key";--> statement-breakpoint
ALTER TABLE "wishlist_items" RENAME CONSTRAINT "shortlist_items_profile_id_profiles_id_fk" TO "wishlist_items_profile_id_profiles_id_fk";--> statement-breakpoint
ALTER TABLE "wishlist_items" RENAME CONSTRAINT "shortlist_items_product_id_products_id_fk" TO "wishlist_items_product_id_products_id_fk";--> statement-breakpoint
ALTER TYPE "public"."lead_event_type" RENAME VALUE 'shortlist' TO 'wishlist';
