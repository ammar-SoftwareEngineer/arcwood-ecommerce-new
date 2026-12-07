"use client";

import { useEffect, useState } from "react";
import { checkoutAction, checkoutQuoteAction } from "@/actions/checkout";
import FormField from "@/components/ui/FormField";
import { useRouter } from "@/i18n/navigation";
import { formatEgp } from "@/lib/cart/utils";
import {
  checkoutSchema,
  type CheckoutFormValues,
} from "@/lib/validation/checkout.schema";
import { useCartStore } from "@/store/cartStore";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useForm, useWatch } from "react-hook-form";
import { FaCheck } from "react-icons/fa6";
import { toast } from "sonner";

export default function CheckoutForm() {
  const t = useTranslations("checkout.form");
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const loading = useCartStore((s) => s.loading);
  const loadCart = useCartStore((s) => s.loadCart);

  const [quote, setQuote] = useState<Awaited<ReturnType<typeof checkoutQuoteAction>>>(null);
  const {
    register,
    handleSubmit,
    control,
    getValues,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "cod",
    },
  });

  const city = useWatch({ control, name: "city" });
  useEffect(() => {
    if (!items.length) return;
    let active = true;
    const timer = setTimeout(async () => {
      const result = await checkoutQuoteAction(city?.trim() || undefined).catch(() => null);
      if (!active) return;
      setQuote(result);
      const address = result?.default_address;
      if (address && !city) {
        if (!getValues("address")) setValue("address", address.line);
        if (!getValues("postalCode")) setValue("postalCode", address.postal_code);
        if (!getValues("phone")) setValue("phone", address.phone);
        setValue("city", address.city);
      }
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [city, items, getValues, setValue]);

  async function onSubmit(data: CheckoutFormValues) {
    const result = await checkoutAction(data).catch(() => null);

    if (!result?.ok) {
      toast.error(result?.error ?? t("error"));
      return;
    }

    if (result.paymentUrl) {
      const paymentUrl = new URL(result.paymentUrl, process.env.NEXT_PUBLIC_BACKEND_BASE_URL ?? window.location.origin);
      if (paymentUrl.protocol === "https:" || paymentUrl.protocol === "http:") {
        window.location.assign(paymentUrl.href);
        return;
      }
      toast.error(t("error"));
      return;
    }
    await loadCart();
    toast.success(t("success", { orderId: result.orderId }));
    router.push("/");
  }

  if (loading) {
    return (
      <div className="border border-neutral-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-black/60">{t("loading")}</p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="border border-neutral-200 bg-white p-6 shadow-sm md:p-8">
        <h2 className="mb-4 text-xl font-semibold text-neutral-900">{t("title")}</h2>
        <p className="text-black/70">{t("emptyCart")}</p>
      </div>
    );
  }

  return (
    <div className="border border-neutral-200 bg-white p-6 shadow-sm md:p-8 lg:p-10">
      <h2 className="mb-6 text-xl font-semibold text-neutral-900">{t("title")}</h2>

      <form
        method="post"
        onSubmit={handleSubmit(onSubmit, () => {
          const firstError = Object.values(errors)[0]?.message;
          if (firstError) toast.error(firstError);
        })}
        className="space-y-4"
        noValidate
      >
        <div className="grid grid-cols-12 gap-4">
          <FormField
            id="checkoutFirstName"
            label={t("firstName")}
            placeholder={t("firstNamePlaceholder")}
            className="col-span-12 md:col-span-6"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register("firstName")}
          />

          <FormField
            id="checkoutLastName"
            label={t("lastName")}
            placeholder={t("lastNamePlaceholder")}
            className="col-span-12 md:col-span-6"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register("lastName")}
          />

          <FormField
            id="checkoutEmail"
            label={t("email")}
            type="email"
            placeholder={t("emailPlaceholder")}
            className="col-span-12 md:col-span-6"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />

          <FormField
            id="checkoutPhone"
            label={t("phone")}
            type="tel"
            placeholder={t("phonePlaceholder")}
            className="col-span-12 md:col-span-6"
            autoComplete="tel"
            error={errors.phone?.message}
            {...register("phone")}
          />

          <FormField
            id="checkoutAddress"
            label={t("address")}
            placeholder={t("addressPlaceholder")}
            className="col-span-12"
            autoComplete="street-address"
            error={errors.address?.message}
            {...register("address")}
          />

          <FormField
            id="checkoutCity"
            label={t("city")}
            placeholder={t("cityPlaceholder")}
            className="col-span-12 md:col-span-6"
            autoComplete="address-level2"
            list="checkout-cities"
            error={errors.city?.message}
            {...register("city")}
          />

          <datalist id="checkout-cities">
            {quote?.cities.map((name) => <option key={name} value={name} />)}
          </datalist>
          <FormField id="checkoutPostalCode" className="col-span-12 md:col-span-6"
            label={t("postalCode")} autoComplete="postal-code"
            error={errors.postalCode?.message} {...register("postalCode")} />
          {quote?.shipping && (
            <p className="col-span-12">{t("shipping", { fee: formatEgp(quote.shipping.fee), total: formatEgp(quote.total) })}</p>
          )}

          <fieldset className="col-span-12 space-y-3">
            <legend className="mb-2 block text-xs font-semibold uppercase tracking-widest text-neutral-600">
              {t("paymentMethod")}
            </legend>
            <label className="flex cursor-pointer items-center gap-3 border border-neutral-200 px-4 py-3 has-checked:border-main has-checked:bg-main/5">
              <input
                type="radio"
                value="cod"
                className="accent-(--primary)"
                {...register("paymentMethod")}
              />
              <span className="text-sm font-medium text-neutral-900">{t("payment.cod")}</span>
            </label>
            <label className="flex cursor-pointer items-center gap-3 border border-neutral-200 px-4 py-3 has-checked:border-main has-checked:bg-main/5">
              <input
                type="radio"
                value="card"
                className="accent-(--primary)"
                {...register("paymentMethod")}
              />
              <span className="text-sm font-medium text-neutral-900">{t("payment.card")}</span>
            </label>
            {errors.paymentMethod?.message ? (
              <p className="text-sm text-red-600">{errors.paymentMethod.message}</p>
            ) : null}
          </fieldset>

          <div className="col-span-12">
            <button
              type="submit"
              disabled={isSubmitting}
              className="cta mt-2 inline-flex w-full items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <span>{isSubmitting ? t("submitting") : t("submit")}</span>
              <FaCheck size={16} aria-hidden />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
