import { toast } from "sonner";
import type { WishlistResult } from "@/actions/wishlist";
import type { Product } from "@/lib/api/products";
import { productSlug, toWishlistPayload } from "@/lib/products/product";
import { shareProduct as shareProductLink } from "@/lib/products/shareProduct";
import {
  addWishlistWithToast,
  removeWishlistWithToast,
  type WishlistPayload,
} from "@/lib/wishlist/wishlist-toast";

type ToastT = (key: string) => string;

/** Share product link (native share or copy) */
export async function shareProduct(product: Product, locale: string, toastT: ToastT) {
  const href = `/products/${product.slug ?? productSlug(product.name)}` as const;

  await shareProductLink({
    locale,
    href,
    title: product.name,
    onCopied: () => toast.success(toastT("linkCopied")),
    onFailed: () => toast.error(toastT("shareFailed")),
  });
}

/** Add or remove wishlist with toast feedback */
export async function toggleProductWishlist(
  product: Product,
  inWishlist: boolean,
  addItem: (item: WishlistPayload) => Promise<WishlistResult>,
  removeItem: (productId: string) => Promise<WishlistResult>,
  toastT: ToastT,
) {
  if (inWishlist) {
    await removeWishlistWithToast(removeItem, toastT, product.id);
    return;
  }

  await addWishlistWithToast(addItem, toastT, toWishlistPayload(product));
}
