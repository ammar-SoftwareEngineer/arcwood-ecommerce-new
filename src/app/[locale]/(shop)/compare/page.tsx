import { getLocale } from "next-intl/server";
import CompareProducts from "@/components/products/CompareProducts";
import HeroPages from "@/components/layout/hero/HeroPages";
import { loadCompare } from "@/actions/compare";

export default async function ComparePage() {
  const ar = (await getLocale()) === "ar";
  const result = await loadCompare();

  return (
    <>
      <HeroPages title={ar ? "مقارنة المنتجات" : "Compare products"} />
      <CompareProducts
        initialProducts={result.products ?? []}
        initialError={result.error}
      />
    </>
  );
}
