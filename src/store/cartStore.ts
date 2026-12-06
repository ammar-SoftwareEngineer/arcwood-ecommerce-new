/**
 * Client cart state (Zustand).
 * Flow: optimistic UI update → Server Action → reload or rollback on error.
 */
import { create } from "zustand";
import {
  addCartItemAction,
  decreaseCartItemAction,
  loadCartAction,
  removeCartItemAction,
  type CartResult,
} from "@/actions/cart";
import type { CartItem } from "./types";

type CartStore = {
  items: CartItem[];
  loading: boolean;
  loadCart: () => Promise<void>;
  addItem: (item: Omit<CartItem, "id" | "quantity">) => Promise<CartResult>;
  decreaseItem: (productId: string, lineId?: string) => Promise<CartResult>;
  removeItem: (productId: string, lineId?: string) => Promise<CartResult>;
};

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  loading: true,

  loadCart: async () => {
    set({ loading: true });
    const items = await loadCartAction();
    set({ items, loading: false });
  },

  addItem: async (item) => {
    const previous = get().items;
    const existing = previous.find((i) => i.product_id === item.product_id && i.variant_id === item.variant_id);

    // Optimistic: bump qty or append temp row until server confirms.
    set({
      items: existing
        ? previous.map((i) =>
            i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i,
          )
        : [...previous, { ...item, id: `temp-${item.product_id}`, quantity: 1 }],
    });

    const result = await addCartItemAction(item.product_id, item.slug, item.variant_id);

    if (!result.ok) {
      set({ items: previous });
      return result;
    }

    set({ items: await loadCartAction() });
    return { ok: true };
  },

  decreaseItem: async (productId, lineId) => {
    const previous = get().items;
    const current = previous.find((i) => lineId ? i.id === lineId : i.product_id === productId);
    if (!current) return { ok: true };

    set({
      items:
        current.quantity <= 1
          ? previous.filter((i) => i.id !== current?.id)
          : previous.map((i) =>
              i.id === current.id ? { ...i, quantity: i.quantity - 1 } : i,
            ),
    });

    const result = await decreaseCartItemAction(productId, lineId);
    if (!result.ok) {
      set({ items: previous });
      return result;
    }

    set({ items: await loadCartAction() });
    return { ok: true };
  },

  removeItem: async (productId, lineId) => {
    const previous = get().items;
    const current = previous.find((i) => lineId ? i.id === lineId : i.product_id === productId);
    set({ items: previous.filter((i) => i.id !== current?.id) });

    const result = await removeCartItemAction(productId, lineId);
    if (!result.ok) {
      set({ items: previous });
      return result;
    }

    return result;
  },

}));
