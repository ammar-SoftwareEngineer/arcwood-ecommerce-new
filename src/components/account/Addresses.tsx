"use client";

import { useState, type FormEvent } from "react";
import { deleteAddress, saveAddress, type Address } from "@/actions/addresses";
import { CiLocationOn } from "react-icons/ci";
import { button, input, panel } from "./styles";

const fields = [
  { key: "label", en: "Address label", ar: "اسم العنوان", autocomplete: "off" },
  { key: "phone", en: "Phone Number", ar: "رقم الهاتف", autocomplete: "tel" },
  { key: "line", en: "Street Address", ar: "عنوان الشارع", autocomplete: "street-address" },
  { key: "city", en: "City", ar: "المدينة", autocomplete: "address-level2" },
  { key: "postal_code", en: "Postal code", ar: "الرمز البريدي", autocomplete: "postal-code" },
] as const;

export default function Addresses({ addresses, ar }: { addresses: Address[]; ar: boolean }) {
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const address = addresses?.find(({ id }) => id === editing);
  const label = (en: string, arabic: string) => ar ? arabic : en;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(fields.map(({ key }) => [key, String(form.get(key) ?? "").trim()])) as Record<(typeof fields)[number]["key"], string>;
    setPending(true);
    const saved = await saveAddress(address?.id ?? null, { ...values, is_default: form.has("is_default") }).catch(() => null);
    setPending(false);
    setError(!saved);
    if (saved) setEditing(null);
  }

  async function remove(id: number) {
    setPending(true);
    const deleted = await deleteAddress(id).catch(() => false);
    setPending(false);
    setError(!deleted);
    if (deleted && id === editing) setEditing(null);
  }

  return (
    <section className="space-y-5">
      <div className={`${panel} flex flex-wrap items-center justify-between gap-4`}>
        <div>
          <h2 className="text-xl font-semibold">{label("Shipping & Billing Addresses", "عناوين الشحن والفواتير")}</h2>
        </div>
        <button type="button" className={button} disabled={pending} onClick={() => setEditing("new")}>{label("Add Address", "إضافة عنوان")}</button>
      </div>
      {addresses?.length === 0 && <p className={panel}>{label("You have no saved addresses.", "مفيش عناوين محفوظة.")}</p>}
      {addresses && addresses.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((item) => (
            <article key={item.id} className={panel}>
              <CiLocationOn size={28} className="mb-2 text-main" aria-hidden />
              <h3 className="font-semibold">{item.label || item.line}</h3>
              <p className="mt-2 break-words">{[item.line, item.city, item.postal_code].join(ar ? "، " : ", ")}</p>
              <p className="mt-1"><bdi>{item.phone}</bdi></p>
              <div className="mt-4 flex gap-4">
                <button type="button" className="cursor-pointer text-main underline" onClick={() => setEditing(item.id)}>{label("Edit", "تعديل")}</button>
                <button type="button" className="cursor-pointer underline" disabled={pending} onClick={() => void remove(item.id)}>{label("Delete", "حذف")}</button>
              </div>
            </article>
          ))}
        </div>
      )}
      {editing && (
        <form key={editing} onSubmit={submit} className={panel}>
          <h3 className="mb-4 text-lg font-semibold">{address ? label("Edit Address", "تعديل العنوان") : label("Add Address", "إضافة عنوان")}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map(({ key, en, ar: arabic, autocomplete }, index) => (
              <label key={key}>{label(en, arabic)}
                <input className={input} name={key} type={key === "phone" ? "tel" : "text"} autoComplete={autocomplete}
                  autoFocus={index === 0} defaultValue={address?.[key] ?? undefined} maxLength={key === "line" ? 250 : 100} required={key !== "label"} />
              </label>
            ))}
          </div>
          <label className="mt-4 flex items-center gap-2"><input type="checkbox" name="is_default" defaultChecked={address?.is_default} />{label("Default address", "العنوان الافتراضي")}</label>
          <div className="mt-5 flex items-center gap-4">
            <button className={button} disabled={pending}>{label("Save Address", "حفظ العنوان")}</button>
            <button type="button" className="cursor-pointer underline" onClick={() => setEditing(null)}>{label("Cancel", "إلغاء")}</button>
          </div>
        </form>
      )}
      {error && <p role="alert">{label("Unable to update your addresses.", "تعذر فتح العناوين أو حفظها. راجع الحقول وإعدادات المتصفح.")}</p>}
    </section>
  );
}
