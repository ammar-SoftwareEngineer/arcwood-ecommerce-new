import { apiRequest, type ApiData } from "./client";

type Partner = {
  id: number;
  name: string;
  logo_url: string | null;
  url: string | null;
};

export async function getPartners() {
  const response = await apiRequest<ApiData<Partner[]>>("partners");
  return response.data;
}
