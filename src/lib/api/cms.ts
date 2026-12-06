import { cache } from "react";
import { apiOrNull, apiRequest, type ApiData } from "./client";
import type { ApiProduct } from "./products";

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

type Page = { title: string; sections: PageSection[] };
type Banner = { image_url: string | null; image_alt: string | null; link: string | null; title: string | null };
type Home = {
  page: Page | null;
  banners: { home_hero: Banner[]; home_promo: Banner[] };
  new_arrivals: ApiProduct[];
  best_sellers: ApiProduct[];
};

export const getHome = cache(async () => {
  return (await apiRequest<ApiData<Home>>("home")).data;
});

export async function getCmsPage(key: string, locale?: string) {
  const response = await apiOrNull(apiRequest<ApiData<Page>>(`pages/${encodeURIComponent(key)}`, { locale }));
  return response?.data ?? null;
}
