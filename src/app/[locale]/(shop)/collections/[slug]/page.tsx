import { redirect } from "@/i18n/navigation";
import { productsPath } from "@/lib/products/product-query";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

/** Collection products use /products with the same filter sidebar */
export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  redirect({ href: productsPath({ collection: slug }), locale });
}
