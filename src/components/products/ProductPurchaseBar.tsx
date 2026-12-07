"use client";

import { useLocale, useTranslations } from "next-intl";
import { CiShare2, CiShop } from "react-icons/ci";
import { IoIosHeart, IoIosHeartEmpty } from "react-icons/io";
import CartQuantityStepper from "@/components/cart/CartQuantityStepper";
import { addToCartWithToast, decreaseCartWithToast } from "@/components/cart";
import { shareProduct, toggleProductWishlist } from "@/lib/products/product-actions";
import type { Product } from "@/lib/api/products";
import { toCartPayload } from "@/lib/products/product";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

type Props = {
  product: Product;
  className?: string;
  stepperClassName?: string;
};

export default function ProductPurchaseBar({
  product,
  className = "flex w-full flex-wrap items-center gap-2 border-t border-black/10 pt-5 sm:pt-6",
  stepperClassName,
}: Props) {
  const locale = useLocale();
  const t = useTranslations("products");
  const toastT = useTranslations("toast");
  const payload = toCartPayload(product);

  const addItem = useCartStore((s) => s.addItem);
  const decreaseItem = useCartStore((s) => s.decreaseItem);
  const line = useCartStore((s) =>
    s.items.find(
      (i) =>
        i.product_id === product.id &&
        (!product.variant_id || i.variant_id === product.variant_id),
    ),
  );
  const qty = line?.quantity ?? 0;
  const addWishlist = useWishlistStore((s) => s.addItem);
  const removeWishlist = useWishlistStore((s) => s.removeItem);
  const inWishlist = useWishlistStore((s) => s.isInWishlist(product.id));

  const btnMain =
    "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 border border-(--primary) bg-(--primary) px-4 py-3 text-sm font-medium text-nowrap text-white transition-colors hover:bg-(--primary)/90 sm:text-base";
  const btnGhost =
    "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 border border-(--primary) bg-white px-4 py-3 text-sm font-medium text-nowrap text-(--primary) transition-colors hover:bg-(--primary)/5 sm:text-base";

  return (
    <div className={className}>
      {qty > 0 ? (
        <CartQuantityStepper
          quantity={qty}
          groupLabel={t("quantity")}
          decreaseLabel={t("decreaseQuantity")}
          increaseLabel={t("increaseQuantity")}
          onDecrease={() =>
            void decreaseCartWithToast(
              (productId) => decreaseItem(productId, line?.id),
              toastT,
              product.id,
            )
          }
          onIncrease={() => void addToCartWithToast(addItem, toastT, payload, qty)}
          className={stepperClassName}
        />
      ) : (
        <button
          type="button"
          className={btnMain}
          onClick={() => void addToCartWithToast(addItem, toastT, payload, qty)}
        >
          <CiShop size={22} aria-hidden />
          {t("addToCart")}
        </button>
      )}

      <button
        type="button"
        aria-pressed={inWishlist}
        className={`${btnGhost} ${inWishlist ? "bg-(--primary)/5" : ""}`}
        onClick={() =>
          void toggleProductWishlist(product, inWishlist, addWishlist, removeWishlist, toastT)
        }
      >
        {inWishlist ? (
          <IoIosHeart size={22} aria-hidden />
        ) : (
          <IoIosHeartEmpty size={22} aria-hidden />
        )}
        {inWishlist ? t("quickView.removeFromWishlist") : t("quickView.addToWishlist")}
      </button>

      <button
        type="button"
        className={btnGhost}
        onClick={() => void shareProduct(product, locale, toastT)}
      >
        <CiShare2 size={22} aria-hidden />
        {t("quickView.share")}
      </button>
    </div>
  );
}
