import type { Product } from "@/lib/api/products";

export type ProductSpecRow = {
  label: string;
  value: string;
};

/** Main image + gallery (unique, main first). */
export function getProductGallery(product: Product): string[] {
  const urls = new Set<string>();

  const main = product.image_url?.trim();
  if (main) urls.add(main);

  for (const url of product.gallery_images ?? []) {
    const trimmed = url?.trim();
    if (trimmed) urls.add(trimmed);
  }

  return [...urls];
}

function descriptionText(value?: string | null): string {
  const entities: Record<string, string> = {
    amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", "#39": "'", nbsp: " ",
  };

  return (value ?? "")
    .replace(/<li\b[^>]*>/gi, "• ")
    .replace(/<br\b[^>]*>|<\/li\s*>/gi, "\n")
    .replace(/<\/(?:p|div|h[1-6]|ul|ol)\s*>/gi, "\n\n")
    .replace(/<\/?[a-z][^>]*>/gi, "")
    .replace(/&([a-z]+|#39);/gi, (match, entity: string) => entities[entity.toLowerCase()] ?? match)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function getProductShortDescription(product: Product): string {
  const short = descriptionText(product.short_description);
  if (short) return short;

  const full = getProductDescription(product).replace(/\s+/g, " ");
  return full.length > 160 ? `${full.slice(0, 160)}…` : full;
}

export function getProductDescription(product: Product): string {
  return descriptionText(product.description);
}

/** Delivery estimate shown on product page (uses `supply_days` when set). */
export function getDeliveryEstimate(
  product: Product,
  labels: { productDays: (days: number) => string; defaultRange: string; defaultPeak: string },
): { main: string; note?: string } {
  if (product.supply_days != null && product.supply_days > 0) {
    return { main: labels.productDays(product.supply_days) };
  }
  return { main: labels.defaultRange, note: labels.defaultPeak };
}

/** Spec rows with labels from `products.details` translations. */
export function getProductSpecs(
  product: Product,
  t: (key: string) => string,
  isAr: boolean,
): ProductSpecRow[] {
  const yes = isAr ? "نعم" : "Yes";
  const no = isAr ? "لا" : "No";
  const months = isAr ? "شهر" : "month";

  const rows: ProductSpecRow[] = [
    { label: t("specs.name"), value: product.name },
    { label: t("specs.brand"), value: product.brand?.trim() || "Arcwood" },
  ];

  if (product.code) rows.push({ label: t("specs.code"), value: product.code });
  if (product.barcode) rows.push({ label: t("specs.barcode"), value: product.barcode });
  if (product.material) rows.push({ label: t("specs.material"), value: product.material });

  if (product.warranty_months != null) {
    rows.push({
      label: t("specs.warranty"),
      value: `${product.warranty_months} ${months}`,
    });
  }

  if (product.after_sale_service != null) {
    rows.push({
      label: t("specs.afterSale"),
      value: product.after_sale_service ? yes : no,
    });
  }

  if (product.price_excludes_vat != null) {
    rows.push({
      label: t("specs.vatExcluded"),
      value: product.price_excludes_vat ? yes : no,
    });
  }

  if (product.price_excludes_transport != null) {
    rows.push({
      label: t("specs.transportExcluded"),
      value: product.price_excludes_transport ? yes : no,
    });
  }

  if (product.supply_days != null) {
    rows.push({
      label: t("specs.supplyDuration"),
      value: isAr
        ? `${product.supply_days} أيام بعد استلام أمر التوريد`
        : `${product.supply_days} days after receiving the supply order`,
    });
  }

  return rows;
}
