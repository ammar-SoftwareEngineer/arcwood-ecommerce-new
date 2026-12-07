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
    title: section.title ?? banner?.title,
    description: section.body,
    cta_label: section.cta_label,
    image_alt: banner?.image_alt,
    ends_at: section.ends_at,
    image,
    cta_href: section.link ?? banner?.link ?? "/products",
  };
}
