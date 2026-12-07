import { apiRequest, type ApiData } from "./client";

export type CatalogGroup = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  children?: CatalogGroup[];
};

export async function getCollections() {
  return (await apiRequest<ApiData<CatalogGroup[]>>("collections")).data;
}
