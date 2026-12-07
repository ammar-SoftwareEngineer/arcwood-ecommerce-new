"use client";

import { useMemo } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import "@/styles/layout/HeroPages.css";

const formatSegment = (s: string) =>
  s.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

type HeroPagesProps = {
  title?: string;
  image?: string | null;
  subtitle?: string | null;
  /** When set, replaces auto breadcrumbs (Home is always first) */
  breadcrumbs?: BreadcrumbItem[];
};

export default function HeroPages({ title, image, subtitle, breadcrumbs: customCrumbs }: HeroPagesProps) {
  // next-intl pathname is locale-free (App Router + i18n)
  const pathname = usePathname();
  const t = useTranslations("hero");

  const { pageTitle, breadcrumbs } = useMemo(() => {
    const home: BreadcrumbItem = { label: t("home"), href: "/" };

    if (customCrumbs?.length) {
      return {
        pageTitle: title?.trim() || customCrumbs.at(-1)?.label || t("home"),
        breadcrumbs: [home, ...customCrumbs],
      };
    }

    const segments = pathname.replace(/\/+$/, "").split("/").filter(Boolean);
    const getLabel = (seg: string) => (t.has(seg) ? t(seg) : formatSegment(seg));
    const isBlogDetail = segments[0] === "blogs" && segments.length === 2;

    const breadcrumbs = isBlogDetail
      ? [
          home,
          { label: t("blogs"), href: "/blogs" },
          { label: title?.trim() || t("blog-details") },
        ]
      : [
          home,
          ...segments.map((seg, i) => ({
            label:
              i === segments.length - 1 && title?.trim()
                ? title.trim()
                : getLabel(seg),
            href:
              i === segments.length - 1
                ? undefined
                : `/${segments.slice(0, i + 1).join("/")}`,
          })),
        ];

    const pageTitle = isBlogDetail
      ? title?.trim() || t("blog-details")
      : title?.trim() || (segments.at(-1) ? getLabel(segments.at(-1)!) : t("home"));

    return { pageTitle, breadcrumbs };
  }, [pathname, title, t, customCrumbs]);

  return (
    <section
      className="hero-pages-section relative h-[40vh]"
      style={image ? { backgroundImage: `url("${image.replace(/"/g, "\\\"")}")` } : undefined}
    >
      <div className="absolute inset-0 flex items-center bg-black/40">
        <div className="container mx-auto space-y-4 px-6 md:px-20">
          <nav className="flex" aria-label="Breadcrumb">
            <ol className="flex w-fit items-center gap-2 border border-white/80 px-3 py-1.5 text-lg text-white/80">
              {breadcrumbs.map((item, i) => {
                const isLast = i === breadcrumbs.length - 1;

                return (
                  <li key={`${item.label}-${i}`} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden>/ </span>}
                    {isLast || !item.href ? (
                      <span className="font-medium text-white" aria-current={isLast ? "page" : undefined}>
                        {item.label}
                      </span>
                    ) : (
                      <Link href={item.href} className="transition-colors hover:text-white">
                        {item.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>

          <h1 className="text-4xl font-semibold tracking-wide text-white capitalize md:text-5xl">
            {pageTitle}
          </h1>
          {subtitle ? <p className="text-lg text-white">{subtitle}</p> : null}
        </div>
      </div>
    </section>
  );
}
