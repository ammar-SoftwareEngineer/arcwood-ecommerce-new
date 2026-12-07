import { getSettings } from "@/lib/api/settings";
import { getCategories } from "@/lib/api/categories";
import { getHomeSection } from "@/lib/api/cms";
import siteData from "@/lib/data/site.json";
import { productsPath } from "@/lib/products/product-query";
import logo from "../../../public/logo/logoIcon.png";

import Footer from "@/components/layout/footer/Footer";
import Header from "@/components/layout/header/Header";
import RevealOnScroll from "@/components/layout/RevealOnScroll";
import AuthProvider from "@/components/providers/AuthProvider";
import { routing } from "@/i18n/routing";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import type { Metadata } from "next";
import { Barlow_Condensed, Cormorant_Garamond ,Cairo} from "next/font/google";
import { notFound } from "next/navigation";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import "@/styles/globals.css";
import StoreProvider from "@/components/providers/StoreProvider";


const barlowCondensed = Barlow_Condensed({
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant-garamond",
  weight: ["500", "600", "700"],
  display: "swap",
});

const cairo = Cairo({
  subsets: ["arabic"],
  variable: "--font-cairo",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadata" });
  const { seo } = await getSettings();
 

  return {
    title: {
      default: seo?.meta_title ?? t("title.default"),
      template: `%s | ${t("title.default")}`,
    },
    description: seo?.meta_description ?? t("description.default"),
    robots: seo?.allow_indexing === false ? { index: false, follow: false } : undefined,
    verification: {
      google: seo?.google_site_verification ?? undefined,
      other: seo?.bing_site_verification ? { "msvalidate.01": seo.bing_site_verification } : undefined,
    },
    openGraph: seo?.og_image_url ? { images: [seo.og_image_url] } : undefined,
   
  };
}
type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const [messages, settings, categories, announcement] = await Promise.all([
    getMessages(), getSettings(), getCategories(), getHomeSection("announcement"),
  ]);
  const { store, social } = settings;
  const categoryItems = categories.map((category) => ({
    href: productsPath({ category: category.slug }),
    label: category.name,
  }));
  const contact = {
    email: store.email ?? siteData.contact.email,
    address: store.showroom ?? siteData.contact.address,
    phones: store.phone ? [store.phone] : siteData.contact.phones,
  };
  const whatsapp = store.whatsapp?.replace(/[^\d]/g, "").replace(/^0/, "20");

  return (
    <html
      lang={locale}
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`${locale === "ar" ? cairo.variable : `${barlowCondensed.variable} ${cormorantGaramond.variable}`} h-full antialiased`}
    >
      <head>
        <link rel="icon" href={logo.src} />
      </head>
      <body className="min-h-full">
        <NextIntlClientProvider messages={messages}>
          <AuthProvider>
            <StoreProvider>
              <Header
                categoryItems={categoryItems}
                contact={contact}
                social={{
                  facebook: social.facebook ?? siteData.social.facebook,
                  instagram: social.instagram ?? siteData.social.instagram,
                  twitter: social.x ?? siteData.social.twitter,
                  whatsapp: whatsapp ? `https://wa.me/${whatsapp}` : siteData.social.whatsapp,
                }}
                announcement={announcement?.body ?? announcement?.title}
              />
              {children}
              <Footer />
              <RevealOnScroll />
            </StoreProvider>
          </AuthProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}