import { cache } from "react";
import { apiRequest, type ApiData } from "./client";

type Settings = {
  brand: { name: string; tagline: string | null };
  store: {
    phone: string | null;
    email: string | null;
    showroom: string | null;
    map_url: string | null;
    whatsapp?: string | null;
  };
  social: {
    facebook: string | null;
    instagram: string | null;
    linkedin: string | null;
    youtube?: string | null;
    tiktok?: string | null;
    x?: string | null;
  };
  seo?: {
    meta_title?: string;
    meta_description?: string | null;
    allow_indexing?: boolean;
    og_image_url?: string | null;
    google_site_verification?: string | null;
    bing_site_verification?: string | null;
  };
};

export const getSettings = cache(async () => {
  const response = await apiRequest<ApiData<Settings>>("settings");
  return response.data;
});
