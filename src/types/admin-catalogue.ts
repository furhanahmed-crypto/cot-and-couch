export type ColourAdminRow = {
  id: string;
  name: string;
  hex: string;
  isActive: boolean;
  sortPriority: number;
  /** Products with a variant in this colour. */
  productCount: number;
};

export type CategoryAdminRow = {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  sortPriority: number;
  productCount: number;
  useDimensions: boolean;
  useThickness: boolean;
  useSeats: boolean;
  useColour: boolean;
};

export type QualityAdminRow = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string | null;
  warrantyYears: number | null;
  isActive: boolean;
  sortPriority: number;
  productCount: number;
};

export type BrandAdminRow = {
  id: string;
  categoryId: string;
  name: string;
  slug: string;
  isActive: boolean;
  sortPriority: number;
  productCount: number;
};

export type AddonAdminRow = {
  id: string;
  categoryId: string;
  productId: string | null;
  name: string;
  sizeLabel: string | null;
  isActive: boolean;
  sortPriority: number;
  /** Price by quality id. No entry = not offered for that quality. */
  prices: Record<string, number>;
};

export type CategoryDetail = {
  category: CategoryAdminRow;
  qualities: QualityAdminRow[];
  brands: BrandAdminRow[];
  /** Add-ons for the whole category (not one product's). */
  addons: AddonAdminRow[];
  /** Size labels used by this category's variants, for "only for size". */
  sizeLabels: string[];
};
