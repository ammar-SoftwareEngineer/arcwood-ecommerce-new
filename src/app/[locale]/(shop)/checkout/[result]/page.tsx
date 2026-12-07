import { cookies } from "next/headers";
import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { getCustomerToken } from "@/lib/api/customer";
import { getTrackedOrder } from "@/lib/api/orders";

type Props = {
  params: Promise<{ result: string }>;
  searchParams: Promise<{ order?: string }>;
};

export default async function CheckoutResult({ params, searchParams }: Props) {
  const { result } = await params;
  if (result !== "success" && result !== "failure") notFound();

  const { order: requestedNumber } = await searchParams;
  const locale = await getLocale();
  const ar = locale === "ar";
  const token = await getCustomerToken();
  const checkout = (await cookies()).get("arcwood-checkout")?.value;
  const [savedNumber, email] = checkout?.split("\n") ?? [];
  const number = requestedNumber ?? savedNumber;
  const order = typeof number === "string" && /^[a-z0-9-]{1,100}$/i.test(number)
    ? await getTrackedOrder(number, token ? { token } : { email: number === savedNumber ? email : undefined }).catch(() => null)
    : null;

  const statuses = ar
    ? { paid: "اكتمل الدفع", failed: "تعذر إكمال الدفع", pending: "الدفع قيد المعالجة", unpaid: "لم يتم الدفع بعد" }
    : { paid: "Payment completed", failed: "Payment failed", pending: "Payment pending", unpaid: "Payment unpaid" };

  return (
    <section className="container mx-auto space-y-4 px-6 py-16 text-center">
      <h1 className="text-3xl font-semibold">
        {order ? statuses[order.payment_status] : ar ? "تعذّر تأكيد حالة الدفع" : "Could not verify payment status"}
      </h1>
      {order && <p>{ar ? "رقم الطلب" : "Order number"} <bdi>{order.number}</bdi></p>}
      <Link href={order && token ? `/orders/${encodeURIComponent(order.number)}` : "/track-order"} className="text-main underline">
        {order && token ? (ar ? "تفاصيل الطلب" : "Order details") : (ar ? "تتبّع الطلب" : "Track order")}
      </Link>
    </section>
  );
}
