import CategoryGrid from "@/components/categories/CategoryGrid";
import ButtonMore from "@/components/ui/ButtonMore";
import HeaderSection from "@/components/ui/HeaderSection";
import type { Category } from "@/lib/api/categories";
import type { PageSection } from "@/lib/api/cms";
import { getTranslations } from "next-intl/server";

type Props = {
  categories: Category[];
  heading?: PageSection | null;
};

export default async function Categories({ categories, heading }: Props) {
  const t = await getTranslations("home");

  return (
    <section className="categories-section py-12">
      <div className="container mx-auto px-8 py-12 xl:px-16">
        <HeaderSection
          subtitle={heading?.eyebrow ?? t("categories.subtitle")}
          title={heading?.title ?? t("categories.title")}
        />
        <CategoryGrid categories={categories.slice(0, 8)} />
        <ButtonMore href="/categories" text={t("cta.viewAllCategories")} />
      </div>
    </section>
  );
}
