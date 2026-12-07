"use client";

import { useRouter } from "@/i18n/navigation";
import { productsPath, toQueryString, type ProductQuery } from "@/lib/products/product-query";
import { useTranslations } from "next-intl";
import { CiFilter } from "react-icons/ci";

const inputClass =
  "w-full border border-black/15 px-3 py-2 text-base outline-none focus:border-(--primary)";

type Props = {
  q: ProductQuery;
  show: "mobile" | "desktop";
  materials?: string[];
};

export default function ProductFilters({ q, show, materials = [] }: Props) {
  const t = useTranslations("products.filters");
  const router = useRouter();

  function applyFilters(form: HTMLFormElement) {
    const data = new FormData(form);
    const next: ProductQuery = {
      category: q.category,
      collection: q.collection,
      sort: q.sort,
    };

    for (const key of ["search", "material", "min", "max"] as const) {
      const value = String(data.get(key) ?? "").trim();
      if (value) next[key] = value;
    }

    if (data.get("featured")) next.featured = "1";
    if (data.get("best_seller")) next.best_seller = "1";

    router.push(productsPath(next));
  }

  const form = (
    <form
      key={toQueryString(q)}
      onSubmit={(event) => {
        event.preventDefault();
        applyFilters(event.currentTarget);
      }}
      className="flex w-full flex-col gap-4"
    >
      <div>
        <label className="mb-1 block text-base">{t("search")}</label>
        <input
          name="search"
          type="search"
          defaultValue={q.search ?? ""}
          placeholder={t("searchPlaceholder")}
          className={inputClass}
        />
      </div>

      <div>
        <label className="mb-1 block text-base">{t("material")}</label>
        <select name="material" defaultValue={q.material ?? ""} className={inputClass}>
          <option value="">{t("allMaterials")}</option>
          {materials.map((material) => (
            <option key={material} value={material}>
              {material}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-base">{t("minPrice")}</label>
          <input name="min" type="text" defaultValue={q.min ?? ""} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-base">{t("maxPrice")}</label>
          <input name="max" type="text" defaultValue={q.max ?? ""} className={inputClass} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-base">
        <input name="featured" type="checkbox" value="1" defaultChecked={q.featured === "1"} />
        {t("featured")}
      </label>

      <label className="flex items-center gap-2 text-base">
        <input
          name="best_seller"
          type="checkbox"
          value="1"
          defaultChecked={q.best_seller === "1"}
        />
        {t("bestSeller")}
      </label>

      <button type="submit" className="cta cursor-pointer px-4 py-2.5 text-base font-medium text-white">
        {t("apply")}
      </button>

      <button
        type="button"
        onClick={() =>
          router.push(productsPath({ category: q.category, collection: q.collection }))
        }
        className="cursor-pointer text-center text-base text-neutral-600 underline"
      >
        {t("clear")}
      </button>
    </form>
  );

  if (show === "mobile") {
    return (
      <div className="relative min-w-0 flex-1 lg:hidden">
        <details className="group h-full w-full border border-black/10 bg-white">
          <summary className="cta flex h-11 min-h-11 w-full cursor-pointer list-none items-center justify-center gap-2 px-3 text-base font-medium [&::-webkit-details-marker]:hidden">
            <CiFilter className="mr-2 inline-block" size={20} />
            {t("open")}
          </summary>
          <div className="absolute inset-x-0 top-full z-20 mt-2 w-[90vw] border border-black/10 bg-white p-4 shadow-md">
            {form}
          </div>
        </details>
      </div>
    );
  }

  return (
    <aside className="w-full shrink-0">
      <div className="border border-black/10 bg-white p-4 lg:sticky lg:top-28">
        <h2 className="mb-4 flex items-center gap-2 border-b border-black/10 pb-2 text-xl font-semibold">
          <CiFilter className="mr-2 inline-block" size={20} />
          {t("title")}
        </h2>
        {form}
      </div>
    </aside>
  );
}
