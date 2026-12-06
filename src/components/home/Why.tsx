
import ButtonMore from "@/components/ui/ButtonMore";
import HeaderSection from "@/components/ui/HeaderSection";
import WhyFeatures from "@/components/why/WhyFeatures";
import WhyOverlappingImages from "@/components/why/WhyOverlappingImages";
import { getWhyUs } from "@/lib/api/why";
import { getLocale } from "next-intl/server";

export default async function Why() {
  const why = await getWhyUs();
  const locale = await getLocale();
  const isAr = locale === "ar";
  const subtitle = isAr ? why?.subtitle_ar : why?.subtitle;
  const title = isAr ? why?.title_ar : why?.title;
  const description = isAr ? why?.description_ar : why?.description;
  const features = why?.features.map((feature) => ({
    id: feature.id,
    icon: feature.icon,
    title: isAr ? feature.title_ar : feature.title,
  }));

  const ctaHref = why?.cta_href;
  const ctaLabel = isAr ? why?.cta_label_ar : why?.cta_label;
  if (!why) return null;

  return (
    <section className="why-section">
      <div className="container mx-auto px-8 lg:px-6 xl:px-16 xl:pb-0 pb-16">
        <div className="grid grid-cols-12 gap-8 lg:items-center xl:gap-12">
          <div className="col-span-12 lg:col-span-7 xl:col-span-6">
            <WhyOverlappingImages
              primarySrc={why.primary_image}
              secondarySrc={why.secondary_image}
              primaryAlt={why.primary_image_alt || ""}
              secondaryAlt={why.secondary_image_alt || ""}
            />
          </div>

          <div className="col-span-12 flex flex-col gap-2 lg:col-span-5 xl:col-span-6">
            <HeaderSection className="about-header" subtitle={subtitle || ""} title={title || ""} />
            <p className="mt-6 mb-5 text-lg text-neutral-600">{description}</p>
            <WhyFeatures features={features || []} />
            <div className="flex justify-start pt-2 [&_button]:mx-0 [&_button]:mt-4">
              {ctaHref && ctaLabel && <ButtonMore href={ctaHref} text={ctaLabel} />}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
