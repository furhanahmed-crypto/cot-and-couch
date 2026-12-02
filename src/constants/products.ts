/** Only `published` products are shown in the shop. */
export const PRODUCT_STATUSES = ["draft", "published", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export const PRODUCT_STATUS_TONES = { draft: "outline", published: "strong", archived: "neutral" } as const satisfies Record<ProductStatus, string>;

/** Product photo limits, checked in the browser (quick feedback) and again on the server. */
export const MAX_PRODUCT_IMAGES = 20;
export const MAX_IMAGE_MB = 4;
export const PRODUCT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
