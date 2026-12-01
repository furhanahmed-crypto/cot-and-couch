import * as schema from "@/db/schema";
import { DEMO_GALLERY, DEMO_REELS, STORE_SETTINGS } from "./data/demo";
import { db } from "./db";

/** Store details and published gallery photos / reels. No collections: staff create their own. */
export async function seedDemoContent() {

  await db.batch([
    db.insert(schema.storeSettings).values(STORE_SETTINGS),
    db.insert(schema.media).values([
      ...DEMO_GALLERY.map((photo, index) => ({
        ...photo, type: "gallery" as const, isPublished: true, sortOrder: index + 1,
      })),
      ...DEMO_REELS.map((reel, index) => ({
        ...reel, type: "reel" as const, isPublished: true, sortOrder: index + 1,
      })),
    ]),
  ]);
}
