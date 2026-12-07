import ButtonMore from "@/components/ui/ButtonMore";
import HeaderSection from "@/components/ui/HeaderSection";
import ProductGrid from "@/components/products/ProductGrid";
import type { PageSection } from "@/lib/api/cms";
import type { Product } from "@/lib/api/products";
import { getTranslations } from "next-intl/server";
import "@/styles/home/products.css";

type Props = {
  products: Product[];
  heading?: PageSection | null;
};

export default async function Products({ products, heading }: Props) {
  const t = await getTranslations("home");
  if (products.length === 0) return null;

  return (
    <section className="products-section py-12">
      <div className="container mx-auto px-8 py-12 xl:px-16">
        <HeaderSection
          subtitle={heading?.eyebrow ?? t("products.subtitle")}
          title={heading?.title ?? t("products.title")}
        />
        <ProductGrid products={products} />
        <ButtonMore href="/products" text={t("cta.viewAllProducts")} />
      </div>
    </section>
  );
}
