"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { toast } from "sonner";
import { updateCompare } from "@/actions/compare";
import { useRouter } from "@/i18n/navigation";

export default function CompareButton({ productId }: { productId: string }) {
  const ar = useLocale() === "ar";
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function add() {
    setPending(true);
    const result = await updateCompare(productId).catch(() => null);
    setPending(false);
    if (result?.products) router.push("/compare");
    else toast.error(ar ? "تعذّر إضافة المنتج للمقارنة." : result?.error ?? "Could not add product to comparison.");
  }

  return (
    <button type="button" disabled={pending} onClick={() => void add()} className="self-start text-sm text-main underline">
      {ar ? "أضف للمقارنة" : "Add to comparison"}
    </button>
  );
}
