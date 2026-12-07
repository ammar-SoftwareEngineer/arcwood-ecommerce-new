import ButtonMore from "@/components/ui/ButtonMore";
import ProductGrid from "@/components/products/ProductGrid";
import HeaderSection from "@/components/ui/HeaderSection";
import type { PageSection } from "@/lib/api/cms";
import type { Product } from "@/lib/api/products";
import { getTranslations } from "next-intl/server";

type Props = {
  products: Product[];
  heading?: PageSection | null;
};

export default async function BestSeller({ products, heading }: Props) {
  const t = await getTranslations("home");
  if (products.length === 0) return null;

  return (
    <section className="best-seller-section bg-gray-100 py-12">
      <div className="container mx-auto px-8 py-12 xl:px-16">
        <HeaderSection
          subtitle={heading?.eyebrow ?? t("bestSeller.subtitle")}
          title={heading?.title ?? t("bestSeller.title")}
        />
        <ProductGrid products={products} />
        <ButtonMore href="/products" text={t("cta.viewAllProducts")} />
      </div>
    </section>
  );
}
