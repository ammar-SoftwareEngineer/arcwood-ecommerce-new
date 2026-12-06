import Image from "next/image";
import { getLocale } from "next-intl/server";
import { Link, redirect } from "@/i18n/navigation";
import { button, panel } from "@/components/account/styles";
import { getOrders } from "@/lib/api/orders";
import { getCustomerToken } from "@/lib/api/customer";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const locale = await getLocale();
  const token = await getCustomerToken();
  if (!token) return redirect({ href: "/login", locale });
  const ar = locale === "ar";
  const page = Math.max(1, Number.parseInt((await searchParams).page ?? "", 10) || 1);
  const { data, meta } = await getOrders(token, page);
  const currency = new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" });

  return (
    <section className={panel}>
      <h2 className="mb-5 text-2xl font-semibold">{ar ? "طلباتي" : "My Orders"}</h2>
      {data.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[34rem] text-start text-sm">
            <thead className="border-b border-black/10 bg-neutral-50">
              <tr>
                <th scope="col" className="px-3 py-3 text-start">{ar ? "صور المنتجات" : "Product images"}</th>
                <th scope="col" className="px-3 py-3 text-start">{ar ? "رقم الطلب" : "Order number"}</th>
                <th scope="col" className="px-3 py-3 text-start">{ar ? "التاريخ" : "Date"}</th>
                <th scope="col" className="px-3 py-3 text-start">{ar ? "الحالة" : "Status"}</th>
                <th scope="col" className="px-3 py-3 text-start">{ar ? "الإجمالي" : "Total"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">
              {data.map((order) => (
                <tr key={order.number} className="relative hover:bg-black/5 focus-within:bg-black/5">
                  <td className="px-3 py-3">
                    <div className="flex gap-1">
                      {order.items
                        ?.flatMap((item) => {
                          const src = item.image_url?.trim();
                          return src ? [{ id: item.id, name: item.product_name, src }] : [];
                        })
                        .slice(0, 3)
                        .map((image) => (
                          <div key={image.id} className="relative size-10 shrink-0 overflow-hidden bg-neutral-100">
                            <Image src={image.src} alt={image.name} fill sizes="40px" className="object-cover" />
                          </div>
                        ))}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <Link
                      href={`/orders/${encodeURIComponent(order.number)}`}
                      className="font-semibold text-main underline after:absolute after:inset-0 focus-visible:outline-main"
                    >
                      <bdi>{order.number}</bdi>
                    </Link>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <time dateTime={order.created_at}>{new Date(order.created_at).toLocaleDateString(locale)}</time>
                  </td>
                  <td className="px-3 py-3">{order.status_label}</td>
                  <td className="whitespace-nowrap px-3 py-3">{currency.format(order.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
