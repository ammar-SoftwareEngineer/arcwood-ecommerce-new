import { apiRequest, type ApiData } from "./client";

export type Collection = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  children?: Collection[];
};

export async function getCollections() {
  const response = await apiRequest<ApiData<Collection[]>>("collections");
  return response.data;
}
