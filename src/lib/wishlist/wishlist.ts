/**
 * Adapter: wishlist store rows → `Product` shape for reusing `ProductCard` on `/wishlist`.
 */
import type { Product } from "@/lib/api/products";
import type { WishlistItem } from "@/store/types";

export function wishlistItemToProduct(item: WishlistItem): Product {
  return {
    id: item.product_id,
    name: item.name,
    slug: item.slug,
    category: item.category ?? null,
    category_id: item.category_id ?? null,
    price_egp: item.price_egp,
    image_url: item.image_url,
    is_featured: item.is_featured ?? false,
    is_best_seller: item.is_best_seller ?? false,
    created_at: item.created_at ?? "",
  };
}
