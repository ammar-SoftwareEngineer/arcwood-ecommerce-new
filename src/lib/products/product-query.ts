export const SORT_OPTIONS = [
  { value: "newest", label: "Newest", label_ar: "الأحدث" },
  { value: "price_asc", label: "Price: Low to High", label_ar: "السعر من الأقل" },
  { value: "price_desc", label: "Price: High to Low", label_ar: "السعر من الأعلى" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export type ProductQuery = Record<string, string | undefined>;

/** Fields the filter form edits */
export type FilterFormValues = {
  search: string;
  material: string;
  minPrice: string;
  maxPrice: string;
  isNew: boolean;
  bestSeller: boolean;
};

const textFilters = ["material", "minPrice", "maxPrice", "search"] as const;

/** Build query string for /products (page is added by Pagination) */
export function toQueryString(q: ProductQuery) {
  const params = new URLSearchParams();

  if (q.category) params.set("category", q.category);
  if (q.collection) params.set("collection", q.collection);
  if (q.material) params.set("material", q.material);
  if (q.minPrice) params.set("minPrice", q.minPrice);
  if (q.maxPrice) params.set("maxPrice", q.maxPrice);
  if (q.search) params.set("search", q.search);
  if (q.isNew === "true") params.set("isNew", "true");
  if (q.bestSeller === "true") params.set("bestSeller", "true");

  if (q.sort && SORT_OPTIONS.some((option) => option.value === q.sort)) {
    params.set("sort", q.sort);
  }

  return params.toString();
}

export function getSort(q: ProductQuery) {
  return SORT_OPTIONS.find((option) => option.value === q.sort)?.value ?? SORT_OPTIONS[0].value;
}

export function productsPath(q: ProductQuery) {
  const queryString = toQueryString(q);
  return queryString ? `/products?${queryString}` : "/products";
}

/** Clear form filters but keep category / collection context */
export function clearFiltersPath(q: ProductQuery) {
  return productsPath({
    category: q.category,
    collection: q.collection,
  });
}

export function queryToFormValues(q: ProductQuery): FilterFormValues {
  return {
    search: q.search ?? "",
    material: q.material ?? "",
    minPrice: q.minPrice ?? "",
    maxPrice: q.maxPrice ?? "",
    isNew: q.isNew === "true",
    bestSeller: q.bestSeller === "true",
  };
}

export function emptyFilterFormValues(): FilterFormValues {
  return {
    search: "",
    material: "",
    minPrice: "",
    maxPrice: "",
    isNew: false,
    bestSeller: false,
  };
}

/** Form submit → URL query (keeps category / collection / sort) */
export function filterValuesToQuery(values: FilterFormValues, current: ProductQuery): ProductQuery {
  const next: ProductQuery = {};

  for (const key of textFilters) {
    const value = values[key].trim();
    if (value) next[key] = value;
  }

  if (values.isNew) next.isNew = "true";
  if (values.bestSeller) next.bestSeller = "true";
  if (current.category) next.category = current.category;
  if (current.collection) next.collection = current.collection;
  if (current.sort) next.sort = current.sort;

  return next;
}
