import { getCmsPage } from "./cms";

export async function getAboutSections() {
  const page = await getCmsPage("about");
  return (page?.sections ?? [])
    .filter(({ key }) => key !== "why_choose_us")
    .sort((a, b) => a.sort - b.sort)
    .map((section) => ({
      id: section.key,
      slug: section.key,
      badge: section.eyebrow ?? "",
      title: section.title ?? "",
      description: section.body ?? "",
      image: section.image_url,
      image_alt: section.title ?? "",
    }));
}

export type AboutSection = Awaited<ReturnType<typeof getAboutSections>>[number];
