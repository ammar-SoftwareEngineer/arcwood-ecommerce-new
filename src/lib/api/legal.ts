import { getCmsPage, type PageSection } from "./cms";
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

const fallbackPages = legalData as Record<"en" | "ar", LegalLocaleBundle>;

export async function getLegalPage(
  key: LegalPageKey,
  locale: string,
): Promise<LegalPageData> {
  const language: "en" | "ar" = locale === "ar" ? "ar" : "en";
  const cmsPage = await getCmsPage(cmsKeys[key], language);

  if (cmsPage?.sections.length) return legalFromCms(cmsPage.sections);

  const fallback = fallbackPages[language]?.[key];
  if (!fallback) {
    throw new Error(`Legal page not found: ${key} (${language})`);
  }

  return fallback;
}

function legalFromCms(sections: PageSection[]): LegalPageData {
  return {
    sections: [...sections]
      .sort((a, b) => a.sort - b.sort)
      .map((section) => ({
        title: section.title ?? undefined,
        paragraphs: (section.body ?? "").split(/\n{2,}/).filter(Boolean),
      })),
  };
}
