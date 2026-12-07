import SeoScripts from "@/components/layout/SeoScripts";
import Partners from "@/components/home/Partners";
import { seoMetadata } from "@/lib/api/seo";
import BestSeller from "@/components/home/BestSeller";
import Discounts from "@/components/home/Discounts";
import HeroSection from "@/components/home/HeroSection";
import Products from "@/components/home/Products";
import Blogs from "@/components/home/Blogs";
import Why from "@/components/home/Why";
import Categories from "@/components/home/Categories";

import { getHome } from "@/lib/api/cms";

export async function generateMetadata() {
  const { page } = await getHome();
  return page?.seo ? seoMetadata(page.seo) : {};
}

export default async function Home() {
  const { banners, page } = await getHome();
  const slides = banners.home_hero.flatMap(({ image_url }) => image_url ? [{ image: image_url }] : []);


  return (
    <div>
      <SeoScripts seo={page?.seo} />
      <HeroSection key={slides.map(({ image }) => image).join()} apiSlides={slides} />
      <Categories />
      <Products />
      <Why />
      <BestSeller />
      <Discounts />
      <Blogs />
      <Partners />
    </div>
  );
}
