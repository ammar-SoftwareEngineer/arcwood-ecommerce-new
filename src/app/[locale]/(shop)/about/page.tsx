import { getCmsPage } from "@/lib/api/cms";
import { seoMetadata } from "@/lib/api/seo";
import AboutSectionRow from "@/components/about/AboutSectionRow";
import WhyUs from "@/components/about/WhyUs";
import HeroPages from "@/components/layout/hero/HeroPages";
import { getAboutSections } from "@/lib/api/about";
import { getTranslations } from "next-intl/server";
import { getWhyUs } from "@/lib/api/why";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const cmsPage = await getCmsPage("about", locale);
  if (cmsPage?.seo) return seoMetadata(cmsPage.seo);
  const t = await getTranslations({ locale, namespace: "metadata" });

  return {
    title: t("title.about"),
    description: t("description.about"),
  };
}

export default async function AboutPage() {
  const sections = await getAboutSections();
  const why = await getWhyUs("about");

  return (
    <div>
      <HeroPages />
      <section className="py-12 md:py-20">
        <div className="container mx-auto space-y-24 px-8 md:space-y-20 lg:px-6 xl:px-16">
          {sections?.map((section, index) => (
            <AboutSectionRow
              key={section.id}
              sectionAbout={section}
              reverse={index % 2 === 1}
            />
          ))}
          <WhyUs why={why} />
        </div>
      </section>
    </div>
  );
}
