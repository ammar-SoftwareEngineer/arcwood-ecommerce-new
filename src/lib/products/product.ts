/**
 * Shared product helpers for links and cart/wishlist UI payloads.
 */
import type { Product } from "@/lib/api/products";
import type { CartItem, WishlistItem } from "@/store/types";

/** Fallback slug when API slug is missing. */
export function productSlug(name: string) {
  return name.toLowerCase().replace(/ /g, "-");
}

/** Fields passed into cart add/increase actions + toast UI. */
export function toCartPayload(product: Product): Omit<CartItem, "id" | "quantity"> {
  return {
    product_id: product.id,
    slug: product.slug ?? undefined,
    name: product.name,
    price_egp: product.price_egp,
    image_url: product.image_url,
    variant_id: product.variant_id,
  };
}

/** Re-use line item fields when +/- quantity in the cart drawer. */
export function toCartPayloadFromItem(item: CartItem): Omit<CartItem, "id" | "quantity"> {
  return {
    product_id: item.product_id,
    slug: item.slug,
    variant_id: item.variant_id,
    name: item.name,
    price_egp: item.price_egp,
    image_url: item.image_url,
  };
}

/** Fields for wishlist add action + toast UI (server mainly needs product_id). */
export function toWishlistPayload(product: Product): Omit<WishlistItem, "id"> {
  return {
    product_id: product.id,
    slug: product.slug ?? undefined,
    name: product.name,
    price_egp: product.price_egp,
    image_url: product.image_url,
    category: product.category,
    category_id: product.category_id,
    is_featured: product.is_featured,
    is_best_seller: product.is_best_seller,
    created_at: product.created_at,
  };
}
