import { create } from "zustand";
import {
  addWishlistItemAction,
  loadWishlistAction,
  removeWishlistItemAction,
  type WishlistResult,
  type WishlistToastKey,
} from "@/actions/wishlist";
import { createRequestQueue } from "./requestQueue";
import type { WishlistItem } from "./types";

type WishlistStore = {
  items: WishlistItem[];
  loading: boolean;
  loadWishlist: () => Promise<void>;
  addItem: (item: Omit<WishlistItem, "id">) => Promise<WishlistResult>;
  removeItem: (productId: string) => Promise<WishlistResult>;
  isInWishlist: (productId: string) => boolean;
};

const enqueue = createRequestQueue();

export const useWishlistStore = create<WishlistStore>((set, get) => {
  function updateWishlist(request: () => Promise<WishlistResult>, messageKey: WishlistToastKey) {
    return enqueue(async (): Promise<WishlistResult> => {
      const result = await request().catch(() => ({ ok: false as const, messageKey }));
      if (result.ok) set({ items: result.items });
      return result;
    });
  }

  return {
    items: [],
    loading: true,
    loadWishlist: () => enqueue(async () => {
      set({ loading: true });
      try {
        set({ items: await loadWishlistAction() });
      } catch {
        console.error("Could not load the wishlist");
      } finally {
        set({ loading: false });
      }
    }),
    addItem: (item) => updateWishlist(
      () => get().isInWishlist(item.product_id)
        ? Promise.resolve({ ok: true, items: get().items })
        : addWishlistItemAction(item.product_id),
      "wishlistSaveFailed",
    ),
    removeItem: (productId) => updateWishlist(
      () => removeWishlistItemAction(productId),
      "wishlistRemoveFailed",
    ),
    isInWishlist: (productId) => get().items.some((item) => item.product_id === productId),
  };
});
