import { getCmsPage } from "./cms";
import legalData from "@/lib/data/legal.json";

export type LegalPageKey =
  | "privacyPolicy"
  | "refundReturn"
  | "shippingDelivery"
  | "termsConditions";

export type LegalSection = {
  title?: string;
  paragraphs: string[];
};

export type LegalPageData = {
  lastUpdated?: string;
  sections: LegalSection[];
};

const cmsKeys = {
  privacyPolicy: "privacy",
  refundReturn: "returns",
  shippingDelivery: "shipping",
  termsConditions: "terms",
} satisfies Record<LegalPageKey, string>;

type LegalLocaleBundle = Record<LegalPageKey, LegalPageData>;

const pages = legalData as Record<"en" | "ar", LegalLocaleBundle>;

export async function getLegalPage(
  key: LegalPageKey,
  locale: string,
): Promise<LegalPageData> {
  const lng: "en" | "ar" = locale === "ar" ? "ar" : "en";
  const cmsPage = await getCmsPage(cmsKeys[key], lng);
  if (cmsPage?.sections.length) {
    return {
      sections: [...cmsPage.sections].sort((a, b) => a.sort - b.sort).map((section) => ({
        title: section.title ?? undefined,
        paragraphs: (section.body ?? "").split(/\n{2,}/).filter(Boolean),
      })),
    };
  }

  const page = pages[lng]?.[key];

  if (!page) {
    throw new Error(`Legal page not found: ${key} (${lng})`);
  }

  return page;
}
