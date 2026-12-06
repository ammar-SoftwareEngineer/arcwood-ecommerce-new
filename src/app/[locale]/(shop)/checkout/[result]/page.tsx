import { getLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";

type Props = {
  params: Promise<{ result: string }>;
  searchParams: Promise<{ order?: string }>;
};

export default async function CheckoutResult({ params, searchParams }: Props) {
  const { result } = await params;
  if (result !== "success" && result !== "failure") notFound();

  const { order } = await searchParams;
  const ar = (await getLocale()) === "ar";
  const success = result === "success";

  return (
    <section className="container mx-auto space-y-4 px-6 py-16 text-center">
      <h1 className="text-3xl font-semibold">
        {success ? (ar ? "اكتمل الدفع" : "Payment completed") : (ar ? "تعذر إكمال الدفع" : "Payment failed")}
      </h1>
      {order && <p>{ar ? "رقم الطلب" : "Order number"} <bdi>{order}</bdi></p>}
      <Link href={success ? "/products" : "/checkout"} className="text-main underline">
        {success ? (ar ? "تصفح المنتجات" : "Browse products") : (ar ? "العودة للدفع" : "Back to checkout")}
      </Link>
    </section>
  );
}
