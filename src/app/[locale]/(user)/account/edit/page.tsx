import { getLocale } from "next-intl/server";
import ProfileForm from "@/components/account/ProfileForm";
import { redirect } from "@/i18n/navigation";
import { getProfile } from "@/lib/api/customer";

export default async function EditAccountPage() {
  const locale = await getLocale();
  const data = await getProfile();
  if (!data) return redirect({ href: "/login", locale });
  return <ProfileForm name={data.name ?? ""} email={data.email ?? ""} phone={data.phone ?? ""} ar={locale === "ar"} />;
}
