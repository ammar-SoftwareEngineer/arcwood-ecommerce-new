"use client";

import { useEffect, useState } from "react";
import { usePathname } from "@/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import logo from "@public/logo/logo1.png";
import navbarData from "@/lib/data/navbar.json";
import type { drawerSocialOrder } from "./drawer-social";
import type { HeaderItem, SiteContact } from "./types";
import "@/styles/layout/Header.css";
import DesktopHeader from "./desktop/DesktopHeader";
import MobileHeader from "./mobile/MobileHeader";

export default function Header({ categoryItems, contact, social, announcement }: {
  categoryItems: HeaderItem[];
  contact: SiteContact;
  social: Record<(typeof drawerSocialOrder)[number], string>;
  announcement?: string | null;
}) {
  const t = useTranslations("header");
  const ar = useLocale() === "ar";
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 100);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = navbarData.navItems.map((item) => ({
    href: item.href,
    label: t(item.labelKey),
  }));

  const menuItems = [
    ...categoryItems,
    { href: "/collections", label: ar ? "المجموعات" : "Collections" },
    { href: "/compare", label: ar ? "المقارنة" : "Compare" },
    { href: "/track-order", label: ar ? "تتبّع الطلب" : "Track order" },
  ];

  const isHomePath = (pathname.replace(/\/+$/, "") || "/") === "/";
  const isOverlayHeader = isHomePath && !isScrolled;
  const isFixedHeader = isScrolled || isOverlayHeader;

  const headerPositionClass = isFixedHeader
    ? "fixed inset-x-0 top-0 text-black transition-colors duration-300"
    : "relative inset-x-0 top-0 text-black transition-colors duration-300";
  const topBarClass = "bg-(--primary) text-white transition-colors duration-300";
  const mainBarClass = isScrolled
    ? "w-full border-black/20 bg-white text-black transition-colors duration-300"
    : "w-full border-white/10 bg-white/75 text-black transition-colors duration-300";
  const navLinkClass = "text-black hover:text-(--primary)";
  const categoryButtonClass = isOverlayHeader
    ? "border-white/35 bg-white/10 text-white hover:bg-white/20"
    : "border-black/20 bg-black/5 text-black hover:bg-black/10";
  const searchIconClass = isOverlayHeader ? "text-white/55" : "text-black/55";
  const mobileBarClass = "border-black/10 bg-white/95 text-black shadow-sm";
  const mobileIconButtonClass = "border-black/15 text-black/85 hover:bg-black/10 hover:text-black";

  return (
    <header className={`${headerPositionClass} z-10`}>
      <DesktopHeader
        promoText={announcement ?? t("promoText")}
        navItems={navItems}
        categoryItems={menuItems}
        categoriesLabel={t("nav.categories")}
        mainBarClass={mainBarClass}
        topBarClass={topBarClass}
        navLinkClass={navLinkClass}
        categoryButtonClass={categoryButtonClass}
        searchIconClass={searchIconClass}
        logoSrc={logo.src}
      />
      <MobileHeader
        navItems={navItems}
        categoryItems={menuItems}
        categoriesLabel={t("nav.categories")}
        mainBarClass={mobileBarClass}
        iconButtonClass={mobileIconButtonClass}
        logoSrc={logo}
        contact={contact}
        social={social}
      />
    </header>
  );
}
