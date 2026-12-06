import { getLocale } from "next-intl/server";
import Addresses from "@/components/account/Addresses";
import { redirect } from "@/i18n/navigation";
import { apiRequest, type ApiData } from "@/lib/api/client";
import { getCustomerToken } from "@/lib/api/customer";
import type { Address } from "@/actions/addresses";

export default async function AddressesPage() {
  const locale = await getLocale();
  const token = await getCustomerToken();
  if (!token) return redirect({ href: "/login", locale });
  const { data } = await apiRequest<ApiData<Address[]>>("account/addresses", { token });
  return <Addresses addresses={data} ar={locale === "ar"} />;
}
