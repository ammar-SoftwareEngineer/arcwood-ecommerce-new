import { getLocale } from "next-intl/server";
import Addresses from "@/components/account/Addresses";
import { redirect } from "@/i18n/navigation";
import { getAddresses } from "@/lib/api/customer";

export default async function AddressesPage() {
  const locale = await getLocale();
  const addresses = await getAddresses();
  if (!addresses) return redirect({ href: "/login", locale });
  return <Addresses addresses={addresses} ar={locale === "ar"} />;
}
