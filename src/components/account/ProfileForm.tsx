"use client";

import { useActionState } from "react";
import { saveProfile } from "@/actions/account";
import { Link } from "@/i18n/navigation";
import { button, input, panel } from "./styles";

const passwords = [
  ["currentPassword", "Current Password", "كلمة المرور الحالية", "current-password"],
  ["newPassword", "New Password", "كلمة المرور الجديدة", "new-password"],
  ["confirmPassword", "Confirm New Password", "تأكيد كلمة المرور الجديدة", "new-password"],
] as const;

export default function ProfileForm({ name, email, phone, ar }: { name: string; email: string; phone: string; ar: boolean }) {
  const [result, submit, pending] = useActionState(saveProfile, null);
  const messages = {
    saved: ar ? "تم حفظ التغييرات." : "Changes saved.",
    invalid: ar ? "راجع البيانات وكلمة المرور الجديدة وتأكيدها." : "Check your details and new password confirmation.",
    password: ar ? "أدخل كلمة مرورك الحالية لتغيير كلمة المرور." : "Enter your current password to change your password.",
    error: ar ? "تعذر حفظ التغييرات." : "Unable to save changes.",
  };

  return (
    <form action={submit} className="space-y-6">
      <section className={panel}>
        <h2 className="mb-5 text-xl font-semibold">{ar ? "البيانات الشخصية" : "Personal Details"}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label>{ar ? "الاسم الكامل" : "Full Name"}
            <input className={input} name="name" autoComplete="name" defaultValue={name} required minLength={2} maxLength={100} />
          </label>
          <label>{ar ? "البريد الإلكتروني" : "Email Address"}
            <input className={input} name="email" type="email" autoComplete="email" value={email} readOnly dir="ltr" />
          </label>
          <label>{ar ? "رقم الهاتف" : "Phone"}
            <input className={input} name="phone" type="tel" autoComplete="tel" defaultValue={phone} maxLength={50} dir="ltr" />
          </label>
        </div>
      </section>
      <section className={panel}>
        <h2 className="mb-5 text-xl font-semibold">{ar ? "تغيير كلمة المرور" : "Change Password"}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {passwords.map(([key, en, arabic, autocomplete]) => (
            <label key={key}>{ar ? arabic : en}
              <input className={input} name={key} type="password" autoComplete={autocomplete} minLength={key === "currentPassword" ? undefined : 8} />
            </label>
          ))}
        </div>
      </section>
      {result && <p role="status">{messages[result]}</p>}
      <div className="flex items-center gap-5">
        <button className={button} disabled={pending}>{ar ? "حفظ التغييرات" : "Save Changes"}</button>
        <Link href="/account" className="text-main underline">{ar ? "إلغاء" : "Cancel"}</Link>
      </div>
    </form>
  );
}
