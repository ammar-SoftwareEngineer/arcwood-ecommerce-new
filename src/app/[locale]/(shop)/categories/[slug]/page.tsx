import { redirect } from "@/i18n/navigation";
import { productsPath } from "@/lib/products/product-query";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

/** Category product pages live on /products with the filter sidebar */
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  redirect({ href: productsPath({ category: slug }), locale });
}
