import { apiRequest, type ApiData } from "./client";

export type ApiCategory = {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  products_count?: number;
};

export type Category = {
  id: string;
  slug: string;
  name: string;
  name_ar: string;
  image_url: string | null;
  product_count: number;
};

export async function getCategories(): Promise<Category[]> {
  const { data } = await apiRequest<ApiData<ApiCategory[]>>("categories");
  return data.map(({ id, slug, name, image_url, products_count }) => ({
    id: String(id), slug, name, name_ar: name, image_url, product_count: products_count ?? 0,
  }));
}
