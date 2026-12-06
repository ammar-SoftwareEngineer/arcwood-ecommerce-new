"use client";

import { CiGrid41, CiUser, CiShoppingBasket, CiLocationOn, CiHeart } from "react-icons/ci";
import { Link, usePathname } from "@/i18n/navigation";

import HeroPages from "@/components/layout/hero/HeroPages";

const sections = [
  { href: "/account", en: "My Account", ar: "حسابي", icon: CiGrid41 },
  { href: "/account/edit", en: "Edit Profile", ar: "تعديل الملف الشخصي", icon: CiUser },
  { href: "/orders", en: "My Orders", ar: "طلباتي", icon: CiShoppingBasket },
  { href: "/account/addresses", en: "Addresses", ar: "العناوين", icon: CiLocationOn },
  { href: "/wishlist", en: "Wishlist", ar: "المفضلة", icon: CiHeart },
];

export function AccountHero({ ar }: { ar: boolean }) {
  const path = usePathname();
  const section = sections.find(({ href }) => href === path);
  return <HeroPages title={section && (ar ? section.ar : section.en)} />;
}

export default function AccountNav({ ar }: { ar: boolean }) {
  const path = usePathname();
  return (
    <nav className="p-2" aria-label={ar ? "قائمة الحساب" : "Account navigation"}>
      {sections.map(({ href, en, ar: arabic, icon: Icon }) => (
        <Link key={href} href={href} aria-current={path === href ? "page" : undefined}
          className={`flex items-center gap-3 px-3 py-3 hover:bg-black/5 ${path === href ? "bg-black/5 font-semibold text-main" : ""}`}>
          <Icon size={21} aria-hidden />{ar ? arabic : en}
        </Link>
      ))}
    </nav>
  );
}
