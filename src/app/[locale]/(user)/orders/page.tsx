import { getLocale } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { button, panel } from "@/components/account/styles";
import { apiRequest, type ApiPage } from "@/lib/api/client";
import { getCustomerToken } from "@/lib/api/customer";

type Order = { number: string; status_label: string; total: number; created_at: string };

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const locale = await getLocale();
  const token = await getCustomerToken();
  if (!token) return redirect({ href: "/login", locale });
  const ar = locale === "ar";
  const page = Math.max(1, Number.parseInt((await searchParams).page ?? "", 10) || 1);
  const { data, meta } = await apiRequest<ApiPage<Order>>("account/orders", { token, query: { page } });
  const currency = new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" });

  return (
    <section className={panel}>
      <h2 className="mb-5 text-2xl font-semibold">{ar ? "طلباتي" : "My Orders"}</h2>
      {data.length ? (
        <ul className="divide-y divide-black/10">
          {data.map((order) => (
            <li key={order.number} className="flex flex-wrap justify-between gap-3 py-4">
              <span className="font-semibold">{order.number}</span>
              <time dateTime={order.created_at}>{new Date(order.created_at).toLocaleDateString(locale)}</time>
              <span>{order.status_label}</span>
              <span>{currency.format(order.total)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div>
          <p className="mb-4">{ar ? "لا توجد طلبات." : "No orders found."}</p>
          <Link href="/products" className={button}>{ar ? "تصفح المنتجات" : "Browse Products"}</Link>
        </div>
      )}
      <nav className="mt-4 flex gap-4">
        {page > 1 && <Link href={{ pathname: "/orders", query: { page: page - 1 } }}>{ar ? "السابق" : "Previous"}</Link>}
        {page < meta.last_page && <Link href={{ pathname: "/orders", query: { page: page + 1 } }}>{ar ? "التالي" : "Next"}</Link>}
      </nav>
    </section>
  );
}
