import ButtonMore from "@/components/ui/ButtonMore";
import HeaderSection from "@/components/ui/HeaderSection";
import ProductGrid from "@/components/products/ProductGrid";
import { getHome, getHomeSection } from "@/lib/api/cms";
import { getTranslations } from "next-intl/server";
import "@/styles/home/products.css";

export default async function Products() {
  const [t, heading, home] = await Promise.all([
    getTranslations("home"),
    getHomeSection("new_arrivals_heading"),
    getHome(),
  ]);

  const products = home.new_arrivals.slice(0, 8);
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
