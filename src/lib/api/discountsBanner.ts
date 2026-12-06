import { getHome } from "./cms";

export async function getDiscountsBanner() {
  const home = await getHome();
  const section = home.page?.sections.find(({ key }) => key === "weekly_deal");
  const banner = home.banners.home_promo[0];
  const image = section?.image_url ?? banner?.image_url;
  if (!section?.ends_at || !image) return null;
  return {
    id: section.key,
    subtitle: section.eyebrow,
    subtitle_ar: section.eyebrow,
    title: section.title ?? banner?.title,
    title_ar: section.title ?? banner?.title,
    description: section.body,
    description_ar: section.body,
    cta_label: section.cta_label,
    cta_label_ar: section.cta_label,
    image_alt: banner?.image_alt,
    image_alt_ar: banner?.image_alt,
    ends_at: section.ends_at,
    days_label: "Days", hours_label: "Hours", minutes_label: "Minutes", seconds_label: "Seconds",
    days_label_ar: "أيام", hours_label_ar: "ساعات", minutes_label_ar: "دقائق", seconds_label_ar: "ثوانٍ",
    image,
    cta_href: section.link ?? banner?.link ?? "/products",
  };
}
