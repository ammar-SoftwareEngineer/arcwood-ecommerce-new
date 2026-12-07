import DiscountCountdown from "@/components/discounts/DiscountCountdown";
import ButtonMore from "@/components/ui/ButtonMore";
import HeaderSection from "@/components/ui/HeaderSection";
import { getDiscountsBanner } from "@/lib/api/discountsBanner";

import { getLocale } from "next-intl/server";

import DiscountImage from "@/components/discounts/DiscountImage";

export default async function Discounts() {
  const banner = await getDiscountsBanner();

  if (!banner) return null;

  const locale = await getLocale();
  const isAr = locale === "ar";

  const countdownLabels = isAr
    ? { days: "يوم", hours: "ساعة", minutes: "دقيقة", seconds: "ثانية" }
    : { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" };

  return (
    <section className="discounts-banner overflow-hidden bg-white shadow-lg">
      <div className="grid grid-cols-12 items-center">
        <div className="col-span-12 flex md:h-[80vh] h-full flex-col justify-center gap-6 px-8 md:px-24 lg:col-span-5  pt-16 md:pt-0 md:pb-0 pb-16">
          <HeaderSection
            subtitle={banner.subtitle ?? ""}
            title={banner.title ?? ""}
            className="discounts-header"
          />
          {banner.description ? (
            <p className="mb-3 text-lg leading-relaxed text-neutral-600 md:text-base">
              {banner.description}
            </p>
          ) : null}
          <DiscountCountdown endsAt={banner.ends_at} labels={countdownLabels} />
          <div className="flex justify-start pt-2 [&_button]:mx-0 [&_button]:mt-4">
            <ButtonMore href={banner.cta_href} text={banner.cta_label ?? ""} />
          </div>
        </div>

        <DiscountImage src={banner.image ?? ""} alt={banner.image_alt ?? ""} />
      </div>
    </section>
  );
}
