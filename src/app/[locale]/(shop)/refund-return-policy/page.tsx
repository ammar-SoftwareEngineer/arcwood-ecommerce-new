import LegalPageView from "@/components/legal/LegalPageView";
import { getCmsPage } from "@/lib/api/cms";
import { getLegalPage } from "@/lib/api/legal";
import { seoMetadata } from "@/lib/api/seo";
import { getLocale, getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const cmsPage = await getCmsPage("returns", locale);
  if (cmsPage?.seo) return seoMetadata(cmsPage.seo);
  const t = await getTranslations({ locale, namespace: "metadata" });
  return {
    title: t("title.refundReturn"),
    description: t("description.refundReturn"),
  };
}

export default async function RefundReturnPolicyPage() {
  const locale = await getLocale();
  return <LegalPageView data={await getLegalPage("refundReturn", locale)} />;
}
