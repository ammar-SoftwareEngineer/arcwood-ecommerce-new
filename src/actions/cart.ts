"use server";

import { customerRequest } from "@/lib/api/customer";
import { type ApiData } from "@/lib/api/client";
import { getCartProduct } from "@/lib/api/products";
import type { CartItem } from "@/store/types";

export type CartToastKey = "cartProductNotFound" | "cartSaveFailed" | "cartRemoveFailed";
export type CartResult = { ok: true } | { ok: false; messageKey: CartToastKey };

type ApiCartItem = {
  id: number;
  product_id: number;
  variant_id: number | null;
  slug: string;
  name: string;
  unit_price: number;
  image_url: string | null;
  quantity: number;
};

async function getItems() {
  return (await customerRequest<ApiData<{ items: ApiCartItem[] }>>("cart")).data.items;
}

export async function loadCartAction(): Promise<CartItem[]> {
  try {
    return (await getItems()).map((item) => ({
      id: String(item.id),
      product_id: String(item.product_id),
      variant_id: item.variant_id == null ? undefined : String(item.variant_id),
      slug: item.slug,
      name: item.name,
      price_egp: Number(item.unit_price),
      image_url: item.image_url,
      quantity: item.quantity,
    }));
  } catch {
    console.error("Could not load the backend cart");
    return [];
  }
}

export async function addCartItemAction(productId: string, slug?: string, variantId?: string): Promise<CartResult> {
  try {
    let variant = variantId ? Number(variantId) : undefined;
    if (!variant && slug) {
      const product = await getCartProduct(slug);
      if (!product || String(product.id) !== productId) return { ok: false, messageKey: "cartProductNotFound" };
      if (product.has_variants) {
        variant = product.variants?.find((item) => item.stock > 0 && item.id === product.default_variant_id)?.id
          ?? product.variants?.find((item) => item.stock > 0)?.id;
        if (!variant) return { ok: false, messageKey: "cartSaveFailed" };
      }
    }
    await customerRequest("cart/items", {
      method: "POST",
      body: { ...(variant ? { variant_id: variant } : { product_id: Number(productId) }), quantity: 1 },
    });
    return { ok: true };
  } catch {
    return { ok: false, messageKey: "cartSaveFailed" };
  }
}

async function updateItem(productId: string, remove: boolean, lineId?: string): Promise<CartResult> {
  try {
    const item = (await getItems()).find((row) =>
      lineId ? String(row.id) === lineId : String(row.product_id) === productId,
    );
    if (!item) return { ok: true };
    await customerRequest(`cart/items/${item.id}`, remove || item.quantity <= 1
      ? { method: "DELETE" }
      : { method: "PATCH", body: { quantity: item.quantity - 1 } });
    return { ok: true };
  } catch {
    return { ok: false, messageKey: "cartRemoveFailed" };
  }
}

export async function decreaseCartItemAction(productId: string, lineId?: string) {
  return updateItem(productId, false, lineId);
}

export async function removeCartItemAction(productId: string, lineId?: string) {
  return updateItem(productId, true, lineId);
}
