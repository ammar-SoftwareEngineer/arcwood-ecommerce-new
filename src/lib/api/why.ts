import { getCmsPage, getHome } from "./cms";

export async function getWhyUs(page: "home" | "about" = "home") {
  const content = page === "home" ? (await getHome()).page : await getCmsPage("about");
  const section = content?.sections.find(({ key }) => key === "why_choose_us");
  if (!section) return null;
  return {
    id: section.key,
    subtitle: section.eyebrow,
    subtitle_ar: section.eyebrow,
    title: section.title,
    title_ar: section.title,
    description: section.body,
    description_ar: section.body,
    primary_image: section.image_url,
    secondary_image: null,
    primary_image_alt: section.title,
    primary_image_alt_ar: section.title,
    secondary_image_alt: null,
    secondary_image_alt_ar: null,
    cta_href: section.link,
    cta_label: section.cta_label,
    cta_label_ar: section.cta_label,
    features: [] as { id: number; icon: string; title: string; title_ar: string }[],
  };
}

export type WhyUsData = NonNullable<Awaited<ReturnType<typeof getWhyUs>>>;
