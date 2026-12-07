"use server";

import { customerRequest } from "@/lib/api/customer";
import type { ApiData } from "@/lib/api/client";
import { mapProduct, type ApiProduct } from "@/lib/api/products";
import { toWishlistPayload } from "@/lib/products/product";
import type { WishlistItem } from "@/store/types";

export type WishlistToastKey = "wishlistSaveFailed" | "wishlistRemoveFailed";
export type WishlistResult = { ok: true; items: WishlistItem[] } | { ok: false; messageKey: WishlistToastKey };

function mapWishlist(items: ApiProduct[]): WishlistItem[] {
  return items.map((product) => ({ id: String(product.id), ...toWishlistPayload(mapProduct(product)) }));
}

export async function loadWishlistAction(): Promise<WishlistItem[]> {
  const { data } = await customerRequest<ApiData<ApiProduct[]>>("wishlist");
  return mapWishlist(data);
}

export async function addWishlistItemAction(productId: string): Promise<WishlistResult> {
  const id = Number(productId);
  if (!Number.isSafeInteger(id) || id <= 0) return { ok: false, messageKey: "wishlistSaveFailed" };

  try {
    const { data } = await customerRequest<ApiData<ApiProduct[]>>("wishlist", {
      method: "POST", body: { product_id: id },
    });
    return { ok: true, items: mapWishlist(data) };
  } catch {
    return { ok: false, messageKey: "wishlistSaveFailed" };
  }
}

export async function removeWishlistItemAction(productId: string): Promise<WishlistResult> {
  const id = Number(productId);
  if (!Number.isSafeInteger(id) || id <= 0) return { ok: false, messageKey: "wishlistRemoveFailed" };

  try {
    const { data } = await customerRequest<ApiData<ApiProduct[]>>(`wishlist/${id}`, { method: "DELETE" });
    return { ok: true, items: mapWishlist(data) };
  } catch {
    return { ok: false, messageKey: "wishlistRemoveFailed" };
  }
}
