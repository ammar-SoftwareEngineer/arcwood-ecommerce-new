/**
 * Full cart page UI: desktop table, mobile cards and order summary.
 * Reads live state from `useCartStore`; line mutations live in `CartLineItem`.
 */
"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import CartSkeleton from "@/components/cart/CartSkeleton";
import { useCartStore } from "@/store/cartStore";
import { formatEgp, cartItemCount, cartSubtotal } from "../../lib/cart/utils";
import CartLineItem from "./CartLineItem";

const th = "border-b border-black/10 px-4 py-3 text-start text-sm font-semibold uppercase tracking-wide text-black/70";

export default function CartTable() {
  const t = useTranslations("products.cart");
  const items = useCartStore((s) => s.items);
  const loading = useCartStore((s) => s.loading);
  const subtotal = cartSubtotal(items);
  const itemCount = cartItemCount(items);

  if (loading) {
    return <CartSkeleton />;
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-lg text-black/70">{t("empty")}</p>
        <Link href="/products" className="border border-main bg-main px-6 py-2.5 font-medium text-white hover:bg-main/90">
          {t("continueShopping")}
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Desktop: product table */}
      <div className="col-span-12 md:col-span-8">
        <div className="mt-8 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr>
                <th className={th}>{t("product")}</th>
                <th className={th}>{t("unitPrice")}</th>
                <th className={th}>{t("quantity")}</th>
                <th className={th}>{t("lineTotal")}</th>
                <th className={`${th} text-end`}>{t("actions")}</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <CartLineItem key={item.id} item={item} variant="table" />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile: card list (same data, no table) */}
      <div className="col-span-12 md:col-span-4 md:hidden">
        <ul className="mt-8 flex flex-col gap-4">
          {items.map((item) => (
            <li key={item.id}>
              <CartLineItem item={item} variant="mobile" />
            </li>
          ))}
        </ul>
      </div>

      {/* Summary sidebar: totals and CTAs */}
      <div className="col-span-12 md:col-span-4">
        <aside className="mt-8 border border-black/10 bg-neutral-50 p-6 md:ml-auto md:max-w-md">
          <p className="text-sm text-black/60">{t("items", { count: itemCount })}</p>

          <dl className="mt-4 space-y-2 border-t border-black/10 pt-4">
            <div className="flex justify-between">
              <dt className="text-black/70">{t("subtotal")}</dt>
              <dd className="tabular-nums">{formatEgp(subtotal)}</dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-col gap-3">
            <Link
              href="/checkout"
              className="text-center border border-main bg-main py-2.5 font-medium text-white hover:bg-main/90"
            >
              {t("checkout")}
            </Link>
            <Link
              href="/products"
              className="text-center border border-main bg-white py-2.5 font-medium text-main hover:bg-main/5"
            >
              {t("continueShopping")}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
