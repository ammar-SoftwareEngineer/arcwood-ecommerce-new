import type { ReactNode } from "react";
import { getLocale } from "next-intl/server";
import { CiUser } from "react-icons/ci";
import { redirect } from "@/i18n/navigation";
import { signOut } from "@/lib/nextAuth";
import { getProfile } from "@/lib/api/customer";
import AccountNav, { AccountHero } from "@/components/account/AccountNav";

export default async function UserLayout({ children }: { children: ReactNode }) {
  const locale = await getLocale();
  const ar = locale === "ar";
  const data = await getProfile();
  if (!data) return redirect({ href: "/login", locale });

  async function logout() {
    "use server";
    await signOut({ redirectTo: `/${locale}` });
  }

  return (
    <>
      <AccountHero ar={ar} />
      <div className="container mx-auto grid items-start gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:px-8">
        <aside className="border border-black/10 bg-white">
          <div className="flex items-center gap-3 border-b border-black/10 p-5">
            <CiUser size={36} className="shrink-0 text-main" aria-hidden />
            <div className="min-w-0">
              <p className="break-words font-semibold">{data.name}</p>
              <p className="break-all text-sm text-black/65">{data.email}</p>
            </div>
          </div>
          <AccountNav ar={ar} />
          <form action={logout} className="px-2 pb-2">
            <button className="w-full cursor-pointer px-3 py-3 text-start hover:bg-black/5">{ar ? "تسجيل الخروج" : "Log out"}</button>
          </form>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </>
  );
}
