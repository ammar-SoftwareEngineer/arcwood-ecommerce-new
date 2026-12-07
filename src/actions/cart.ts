"use server";

import { customerRequest } from "@/lib/api/customer";
import { type ApiData } from "@/lib/api/client";
import { getCartProduct } from "@/lib/api/products";
import type { CartItem } from "@/store/types";

export type CartToastKey = "cartProductNotFound" | "cartSaveFailed" | "cartRemoveFailed";
export type CartResult = { ok: true; items: CartItem[] } | { ok: false; messageKey: CartToastKey };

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

type ApiCart = ApiData<{ items: ApiCartItem[] }>;

function cartItems(cart: ApiCart): CartItem[] {
  return cart.data.items.map((item) => ({
    id: String(item.id),
    product_id: String(item.product_id),
    variant_id: item.variant_id == null ? undefined : String(item.variant_id),
    slug: item.slug,
    name: item.name,
    price_egp: Number(item.unit_price),
    image_url: item.image_url,
    quantity: item.quantity,
  }));
}

export async function loadCartAction(): Promise<CartItem[]> {
  return cartItems(await customerRequest<ApiCart>("cart"));
}

export async function addCartItemAction(productId: string, slug?: string, variantId?: string): Promise<CartResult> {
  const id = Number(productId);
  if (!Number.isSafeInteger(id) || id <= 0) return { ok: false, messageKey: "cartProductNotFound" };

  try {
    let variant = variantId ? Number(variantId) : undefined;
    if (variant !== undefined && (!Number.isSafeInteger(variant) || variant <= 0)) {
      return { ok: false, messageKey: "cartSaveFailed" };
    }
    if (!variant && slug) {
      const product = await getCartProduct(slug);
      if (!product || String(product.id) !== productId) return { ok: false, messageKey: "cartProductNotFound" };
      if (product.has_variants) {
        variant = product.variants?.find((item) => item.stock > 0 && item.id === product.default_variant_id)?.id
          ?? product.variants?.find((item) => item.stock > 0)?.id;
        if (!variant) return { ok: false, messageKey: "cartSaveFailed" };
      }
    }
    const cart = await customerRequest<ApiCart>("cart/items", {
      method: "POST",
      body: { ...(variant ? { variant_id: variant } : { product_id: id }), quantity: 1 },
    });
    return { ok: true, items: cartItems(cart) };
  } catch {
    return { ok: false, messageKey: "cartSaveFailed" };
  }
}

async function updateItem(productId: string, remove: boolean, lineId?: string): Promise<CartResult> {
  try {
    const current = await customerRequest<ApiCart>("cart");
    const item = current.data.items.find((row) =>
      lineId ? String(row.id) === lineId : String(row.product_id) === productId,
    );
    if (!item) return { ok: true, items: cartItems(current) };
    const cart = await customerRequest<ApiCart>(`cart/items/${item.id}`, remove || item.quantity <= 1
      ? { method: "DELETE" }
      : { method: "PATCH", body: { quantity: item.quantity - 1 } });
    return { ok: true, items: cartItems(cart) };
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
