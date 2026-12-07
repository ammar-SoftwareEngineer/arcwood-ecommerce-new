import { cache } from "react";
import { apiRequest, type ApiData } from "./client";

/** Category as used in the UI */
export type Category = {
  id: string;
  slug: string;
  name: string;
  image_url: string | null;
  product_count: number;
};

export const getCategories = cache(async (): Promise<Category[]> => {
  const { data } = await apiRequest<
    ApiData<
      Array<{
        id: number;
        name: string;
        slug: string;
        image_url: string | null;
        products_count?: number;
      }>
    >
  >("categories");

  return data.map((row) => ({
    id: String(row.id),
    slug: row.slug,
    name: row.name,
    image_url: row.image_url,
    product_count: row.products_count ?? 0,
  }));
});
