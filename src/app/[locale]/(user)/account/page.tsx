import { getOrders } from "@/lib/api/orders";
import { getCustomerToken } from "@/lib/api/customer";
import { getLocale } from "next-intl/server";
import { CiShoppingBasket, CiLocationOn, CiHeart } from "react-icons/ci";
import { Link } from "@/i18n/navigation";
import { getProfile } from "@/lib/api/customer";
import { button, panel } from "@/components/account/styles";

const shortcuts = [
  { href: "/orders", en: "My Orders", ar: "طلباتي", icon: CiShoppingBasket },
  { href: "/wishlist", en: "Wishlist", ar: "المفضلة", icon: CiHeart },
  { href: "/account/addresses", en: "Addresses", ar: "العناوين", icon: CiLocationOn },
];

export default async function AccountPage() {
  const locale = await getLocale();
  const ar = locale === "ar";
  const token = await getCustomerToken();
  const latest = token ? (await getOrders(token, 1)).data[0] : undefined;
  const name = (await getProfile())?.name ?? "";

  return (
    <div className="space-y-6">
      <section className={`${panel} flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h2 className="text-2xl font-semibold">{ar ? `مرحباً بعودتك، ${name}` : `Welcome back, ${name}`}</h2>
          <p className="mt-2 text-black/65">{ar ? "تابع طلباتك وعدّل بيانات حسابك من هنا." : "Manage your profile and orders from your account."}</p>
        </div>
        <Link href="/account/edit" className={button}>{ar ? "تعديل الملف الشخصي" : "Edit Profile"}</Link>
      </section>
      <div className="grid gap-4 sm:grid-cols-3">
        {shortcuts.map(({ href, en, ar: arabic, icon: Icon }) => (
          <Link key={href} href={href} className={`${panel} flex flex-col gap-4 font-semibold hover:border-main hover:text-main`}>
            <Icon size={30} className="text-main" aria-hidden />{ar ? arabic : en}
          </Link>
        ))}
      </div>
      <section className={panel}>
        <h2 className="text-xl font-semibold">{ar ? "أحدث طلب لك" : "Your latest order"}</h2>
        {latest && (
          <Link href={`/orders/${encodeURIComponent(latest.number)}`} className="my-3 flex flex-wrap justify-between gap-3 border-y border-black/10 py-3">
            <bdi className="font-semibold">{latest.number}</bdi>
            <span>{latest.status_label}</span>
            <span>{new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(latest.total)}</span>
          </Link>
        )}
        <Link href="/orders" className="text-main underline">{ar ? "عرض جميع الطلبات" : "View all orders"}</Link>
      </section>
    </div>
  );
}
