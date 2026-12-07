/** Sort values accepted by GET /products */
export const SORT_OPTIONS = [
  { value: "newest", label: "Newest", label_ar: "الأحدث" },
  { value: "price-asc", label: "Price: Low to High", label_ar: "السعر من الأقل" },
  { value: "price-desc", label: "Price: High to Low", label_ar: "السعر من الأعلى" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
export type ProductQuery = Record<string, string | undefined>;

/** Keep only params the products endpoint understands */
const FILTER_KEYS = [
  "category",
  "collection",
  "material",
  "min",
  "max",
  "search",
  "featured",
  "best_seller",
  "sort",
] as const;

export function toQueryString(q: ProductQuery) {
  const params = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const value = q[key]?.trim();
    if (!value) continue;
    if (key === "sort" && !SORT_OPTIONS.some((option) => option.value === value)) continue;
    params.set(key, value);
  }
  return params.toString();
}

export function getSort(q: ProductQuery): SortValue {
  return SORT_OPTIONS.find((option) => option.value === q.sort)?.value ?? "newest";
}

export function productsPath(q: ProductQuery = {}) {
  const query = toQueryString(q);
  return query ? `/products?${query}` : "/products";
}

/** Map URL search params → getProducts() options */
export function productsApiQuery(q: ProductQuery) {
  return {
    category: q.category,
    collection: q.collection,
    material: q.material,
    min: q.min ? Number(q.min) : undefined,
    max: q.max ? Number(q.max) : undefined,
    featured: q.featured === "1",
    best_seller: q.best_seller === "1",
    search: q.search,
    sort: getSort(q),
  };
}
