"use client";

import { useActionState } from "react";
import { trackOrder } from "@/actions/trackOrder";
import { button, input, panel } from "@/components/account/styles";

export default function TrackOrderForm({ locale }: { locale: string }) {
  const ar = locale === "ar";
  const [result, action, pending] = useActionState(trackOrder, {});
  return (
    <form action={action} className={`${panel} mx-auto max-w-xl space-y-4`}>
      <label className="block">{ar ? "رقم الطلب" : "Order number"}
        <input name="number" className={input} required maxLength={100} dir="ltr" />
      </label>
      <label className="block">{ar ? "البريد المستخدم عند الطلب" : "Checkout email"}
        <input name="email" type="email" className={input} required autoComplete="email" dir="ltr" />
      </label>
      <button className={button} disabled={pending}>{ar ? "تتبّع الطلب" : "Track order"}</button>
      {result.error && <p role="alert">{ar ? "تعذّر عرض الطلب. تأكد من البيانات وحاول مرة أخرى." : result.error}</p>}
      {result.order && (
        <div role="status" className="space-y-1 border-t border-black/10 pt-4">
          <p className="font-semibold"><bdi>{result.order.number}</bdi></p>
          <p>{result.order.status}</p>
          <p>{new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(result.order.total)}</p>
        </div>
      )}
    </form>
  );
}
