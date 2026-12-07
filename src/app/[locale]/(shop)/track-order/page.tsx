import { getLocale } from "next-intl/server";
import TrackOrderForm from "@/components/checkout/TrackOrderForm";
import HeroPages from "@/components/layout/hero/HeroPages";

export default async function TrackOrderPage() {
  const locale = await getLocale();
  return (
    <>
      <HeroPages title={locale === "ar" ? "تتبّع الطلب" : "Track order"} />
      <section className="px-6 py-12"><TrackOrderForm locale={locale} /></section>
    </>
  );
}
