import { cache } from "react";
import { apiRequest, type ApiData } from "./client";

type Settings = {
  brand: { name: string; tagline: string | null; logo_url: string | null };
  store: { phone: string | null; email: string | null; showroom: string | null; map_url: string | null };
  social: { facebook: string | null; instagram: string | null; linkedin: string | null };
};

export const getSettings = cache(async () => {
  return (await apiRequest<ApiData<Settings>>("settings")).data;
});
