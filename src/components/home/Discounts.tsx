import DiscountCountdown from "@/components/discounts/DiscountCountdown";
import ButtonMore from "@/components/ui/ButtonMore";
import HeaderSection from "@/components/ui/HeaderSection";
import DiscountImage from "@/components/discounts/DiscountImage";
import type { DiscountsBanner } from "@/lib/api/cms";
import { getLocale } from "next-intl/server";

type Props = {
  banner: DiscountsBanner | null;
};

export default async function Discounts({ banner }: Props) {
  if (!banner) return null;

  const locale = await getLocale();
  const isAr = locale === "ar";
  const countdownLabels = isAr
    ? { days: "يوم", hours: "ساعة", minutes: "دقيقة", seconds: "ثانية" }
    : { days: "Days", hours: "Hours", minutes: "Minutes", seconds: "Seconds" };

  return (
    <section className="discounts-banner overflow-hidden bg-white shadow-lg">
      <div className="grid grid-cols-12 items-center">
        <div className="col-span-12 flex h-full flex-col justify-center gap-6 px-8 pt-16 pb-16 md:h-[80vh] md:px-24 md:pt-0 md:pb-0 lg:col-span-5">
          <HeaderSection
            subtitle={banner.subtitle ?? ""}
            title={banner.title ?? ""}
            className="discounts-header"
          />
          {banner.description ? (
            <p className="reveal reveal-delay-1 mb-3 text-lg leading-relaxed text-neutral-600 md:text-base">
              {banner.description}
            </p>
          ) : null}
          <DiscountCountdown endsAt={banner.ends_at} labels={countdownLabels} />
          <div className="flex justify-start pt-2">
            <ButtonMore href={banner.cta_href} text={banner.cta_label ?? ""} className="!mx-0 !mt-4" />
          </div>
        </div>

        <DiscountImage src={banner.image ?? ""} alt={banner.image_alt ?? ""} />
      </div>
    </section>
  );
}
