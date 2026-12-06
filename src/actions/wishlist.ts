"use server";

import { customerRequest } from "@/lib/api/customer";
import { type ApiData } from "@/lib/api/client";
import { mapProduct, type ApiProduct } from "@/lib/api/products";
import { toWishlistPayload } from "@/lib/products/product";
import type { WishlistItem } from "@/store/types";

export type WishlistToastKey = "wishlistSaveFailed" | "wishlistRemoveFailed";
export type WishlistResult = { ok: true } | { ok: false; messageKey: WishlistToastKey };

export async function loadWishlistAction(): Promise<WishlistItem[]> {
  try {
    const { data } = await customerRequest<ApiData<ApiProduct[]>>("wishlist");
    return data.map((row) => ({ id: String(row.id), ...toWishlistPayload(mapProduct(row)) }));
  } catch {
    console.error("Could not load the backend wishlist");
    return [];
  }
}

export async function addWishlistItemAction(productId: string): Promise<WishlistResult> {
  try {
    await customerRequest("wishlist", { method: "POST", body: { product_id: Number(productId) } });
    return { ok: true };
  } catch {
    return { ok: false, messageKey: "wishlistSaveFailed" };
  }
}

export async function removeWishlistItemAction(productId: string): Promise<WishlistResult> {
  try {
    await customerRequest(`wishlist/${encodeURIComponent(productId)}`, { method: "DELETE" });
    return { ok: true };
  } catch {
    return { ok: false, messageKey: "wishlistRemoveFailed" };
  }
}
