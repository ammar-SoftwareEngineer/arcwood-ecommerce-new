import { create } from "zustand";
import {
  addCartItemAction,
  decreaseCartItemAction,
  loadCartAction,
  removeCartItemAction,
  type CartResult,
  type CartToastKey,
} from "@/actions/cart";
import { createRequestQueue } from "./requestQueue";
import type { CartItem } from "./types";

type CartStore = {
  items: CartItem[];
  loading: boolean;
  loadCart: () => Promise<void>;
  addItem: (item: Omit<CartItem, "id" | "quantity">) => Promise<CartResult>;
  decreaseItem: (productId: string, lineId?: string) => Promise<CartResult>;
  removeItem: (productId: string, lineId?: string) => Promise<CartResult>;
};

const enqueue = createRequestQueue();

export const useCartStore = create<CartStore>((set) => {
  function updateCart(request: () => Promise<CartResult>, messageKey: CartToastKey) {
    return enqueue(async (): Promise<CartResult> => {
      const result = await request().catch(() => ({ ok: false as const, messageKey }));
      if (result.ok) set({ items: result.items });
      return result;
    });
  }

  return {
    items: [],
    loading: true,
    loadCart: () => enqueue(async () => {
      set({ loading: true });
      try {
        set({ items: await loadCartAction() });
      } catch {
        console.error("Could not load the cart");
      } finally {
        set({ loading: false });
      }
    }),
    addItem: (item) => updateCart(
      () => addCartItemAction(item.product_id, item.slug, item.variant_id),
      "cartSaveFailed",
    ),
    decreaseItem: (productId, lineId) => updateCart(
      () => decreaseCartItemAction(productId, lineId),
      "cartRemoveFailed",
    ),
    removeItem: (productId, lineId) => updateCart(
      () => removeCartItemAction(productId, lineId),
      "cartRemoveFailed",
    ),
  };
});
