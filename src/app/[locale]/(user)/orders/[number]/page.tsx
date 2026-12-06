import Image from "next/image";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { CiImageOn } from "react-icons/ci";
import { Link, redirect } from "@/i18n/navigation";
import { panel } from "@/components/account/styles";
import { getCustomerToken } from "@/lib/api/customer";
import { getOrder } from "@/lib/api/orders";

const paymentLabels = {
  en: { cod: "Cash on delivery", card: "Card payment", unpaid: "Unpaid", pending: "Pending", paid: "Paid", failed: "Failed" },
  ar: { cod: "الدفع عند الاستلام", card: "الدفع بالبطاقة", unpaid: "غير مدفوع", pending: "قيد الانتظار", paid: "مدفوع", failed: "فشل الدفع" },
};

export default async function OrderDetailsPage({ params }: { params: Promise<{ number: string }> }) {
  const locale = await getLocale();
  const token = await getCustomerToken();
  if (!token) return redirect({ href: "/login", locale });

  const { number } = await params;
  if (number === "." || number === "..") notFound();
  const order = await getOrder(number, token);
  if (!order) notFound();

  const ar = locale === "ar";
  const payment = paymentLabels[ar ? "ar" : "en"];
  const currency = new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" });
  const { customer, shipping_address: address } = order;

  return (
    <div className="space-y-5">
      <Link href="/orders" className="inline-block text-main underline">
        {ar ? "الرجوع لطلباتي" : "Back to my orders"}
      </Link>

      <section className={panel}>
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">{ar ? "الطلب" : "Order"} <bdi>{order.number}</bdi></h2>
            <time className="mt-1 block text-sm text-black/65" dateTime={order.created_at}>
              {new Date(order.created_at).toLocaleDateString(locale)}
            </time>
          </div>
          <span className="border border-main/30 bg-main/5 px-3 py-1 text-sm text-main">{order.status_label}</span>
        </header>

        <h3 className="mb-3 mt-6 text-lg font-semibold">{ar ? "المنتجات" : "Items"}</h3>
        <ul className="divide-y divide-black/10 border-y border-black/10">
          {order.items.map((item) => (
            <li key={item.id} className="flex flex-wrap justify-between gap-3 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden bg-neutral-100">
                  {item.image_url?.trim() ? (
                    <Image src={item.image_url.trim()} alt="" fill sizes="64px" className="object-cover" />
                  ) : (
                    <CiImageOn size={24} className="text-black/40" aria-hidden />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold">{item.product_name}</p>
                  {item.variant_label && <p className="text-sm text-black/65">{item.variant_label}</p>}
                  <p className="text-sm text-black/65">{item.quantity} × {currency.format(item.unit_price)}</p>
                </div>
              </div>
              <p className="font-semibold">{currency.format(item.line_total)}</p>
            </li>
          ))}
        </ul>

        <dl className="ms-auto mt-4 max-w-sm space-y-2">
          <div className="flex justify-between gap-3">
            <dt>{ar ? "المجموع الفرعي" : "Subtotal"}</dt>
            <dd>{currency.format(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt>{ar ? "الشحن" : "Shipping"}</dt>
            <dd>{currency.format(order.shipping_fee)}</dd>
          </div>
          <div className="flex justify-between gap-3 border-t border-black/10 pt-2 font-semibold">
            <dt>{ar ? "الإجمالي" : "Total"}</dt>
            <dd>{currency.format(order.total)}</dd>
          </div>
        </dl>
      </section>

      <div className="grid gap-5 sm:grid-cols-2">
        <section className={panel}>
          <h3 className="mb-3 text-lg font-semibold">{ar ? "بيانات الشحن" : "Shipping details"}</h3>
          <address className="space-y-1 break-words not-italic text-black/75">
            <p>{customer.name}</p>
            <p>{address.street}</p>
            <p>{address.city} <bdi>{address.postal_code}</bdi></p>
            <p><bdi>{customer.phone}</bdi></p>
            <p><bdi>{customer.email}</bdi></p>
          </address>
        </section>
        <section className={panel}>
          <h3 className="mb-3 text-lg font-semibold">{ar ? "الدفع" : "Payment"}</h3>
          <dl className="space-y-2">
            <div className="flex justify-between gap-3">
              <dt>{ar ? "الطريقة" : "Method"}</dt>
              <dd>{payment[order.payment_method]}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>{ar ? "حالة الدفع" : "Payment status"}</dt>
              <dd>{payment[order.payment_status]}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
