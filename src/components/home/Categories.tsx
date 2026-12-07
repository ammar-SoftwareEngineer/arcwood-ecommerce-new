import CategoryGrid from "@/components/categories/CategoryGrid";
import ButtonMore from "@/components/ui/ButtonMore";
import HeaderSection from "@/components/ui/HeaderSection";
import { getCategories } from "@/lib/api/categories";
import { getHomeSection } from "@/lib/api/cms";
import { getTranslations } from "next-intl/server";

export default async function Categories() {
  const [categories, t, heading] = await Promise.all([
    getCategories(),
    getTranslations("home"),
    getHomeSection("categories_heading"),
  ]);

  return (
    <section className="categories-section py-12">
      <div className="container mx-auto px-8 py-12 xl:px-16">
        <HeaderSection
          subtitle={heading?.eyebrow ?? t("categories.subtitle")}
          title={heading?.title ?? t("categories.title")}
        />
        <CategoryGrid categories={categories} />
        <ButtonMore href="/categories" text={t("cta.viewAllCategories")} />
      </div>
    </section>
  );
}
