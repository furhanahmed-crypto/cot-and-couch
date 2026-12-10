"use client";

import { create } from "zustand";
import { getCartCountAction } from "@/app/(shop)/cart/actions";
import { getWishlistIdsAction } from "@/app/(shop)/wishlist/actions";

type ShopStore = {
  cartCount: number;
  wishlistIds: string[];
  isLoaded: boolean;
  load: () => Promise<void>;
  setCartCount: (count: number) => void;
  setWishlisted: (productId: string, isWishlisted: boolean) => void;
};

/** Header badges and heart buttons. The database stays the source of truth. */
export const useShopStore = create<ShopStore>((set, get) => ({
  cartCount: 0,
  wishlistIds: [],
  isLoaded: false,

  load: async () => {
    if (get().isLoaded) return;
    const [cartCount, wishlistIds] = await Promise.all([getCartCountAction(), getWishlistIdsAction()]);
    set({ cartCount, wishlistIds, isLoaded: true });
  },

  setCartCount: (cartCount) => set({ cartCount }),

  setWishlisted: (productId, isWishlisted) =>
    set((state) => ({
      wishlistIds: isWishlisted
        ? [productId, ...state.wishlistIds.filter((id) => id !== productId)]
        : state.wishlistIds.filter((id) => id !== productId),
    })),
}));
