import { cache } from "react";
import { apiOrNull, apiRequest, type ApiData } from "./client";
import { mapProducts, type Product } from "./products";
import type { Seo } from "./seo";

export type PageSection = {
  key: string;
  eyebrow: string | null;
  title: string | null;
  body: string | null;
  cta_label: string | null;
  link: string | null;
  ends_at: string | null;
  sort: number;
  image_url: string | null;
};

type Page = { title: string; sections: PageSection[]; seo?: Seo };

type Banner = {
  image_url: string | null;
  image_alt: string | null;
  link: string | null;
  title: string | null;
};

export type Home = {
  page: Page | null;
  banners: { home_hero: Banner[]; home_promo: Banner[] };
  new_arrivals: Product[];
  best_sellers: Product[];
};

type ApiHome = {
  page: Page | null;
  banners: Home["banners"];
  new_arrivals: unknown[];
  best_sellers: unknown[];
};

export type WhyUsData = {
  id: string;
  subtitle: string | null;
  title: string | null;
  description: string | null;
  primary_image: string | null;
  secondary_image: string | null;
  primary_image_alt: string | null;
  secondary_image_alt: string | null;
  cta_href: string | null;
  cta_label: string | null;
  features: { id: number; icon: string; title: string }[];
};

export type DiscountsBanner = NonNullable<ReturnType<typeof discountsFromHome>>;

export const getHome = cache(async (): Promise<Home> => {
  const { data } = await apiRequest<ApiData<ApiHome>>("home");

  return {
    page: data.page,
    banners: data.banners,
    new_arrivals: mapProducts(data.new_arrivals),
    best_sellers: mapProducts(data.best_sellers),
  };
});

export const getCmsPage = cache(async (key: string, locale?: string) => {
  const response = await apiOrNull(
    apiRequest<ApiData<Page>>(`pages/${encodeURIComponent(key)}`, { locale }),
  );
  return response?.data ?? null;
});

export function homeSection(home: Home, key: string) {
  return home.page?.sections.find((section) => section.key === key);
}

export async function getHomeSection(key: string) {
  return homeSection(await getHome(), key);
}

export function whyFromSection(section: PageSection | undefined | null): WhyUsData | null {
  if (!section) return null;

  return {
    id: section.key,
    subtitle: section.eyebrow,
    title: section.title,
    description: section.body,
    primary_image: section.image_url,
    secondary_image: null,
    primary_image_alt: section.title,
    secondary_image_alt: null,
    cta_href: section.link,
    cta_label: section.cta_label,
    features: [],
  };
}

export function whyFromHome(home: Home) {
  return whyFromSection(homeSection(home, "why_choose_us"));
}

export async function getWhyUs(page: "home" | "about" = "home") {
  if (page === "home") return whyFromHome(await getHome());

  const content = await getCmsPage("about");
  const section = content?.sections.find(({ key }) => key === "why_choose_us");
  return whyFromSection(section);
}

export function discountsFromHome(home: Home) {
  const section = homeSection(home, "weekly_deal");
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

export async function getDiscountsBanner() {
  return discountsFromHome(await getHome());
}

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
