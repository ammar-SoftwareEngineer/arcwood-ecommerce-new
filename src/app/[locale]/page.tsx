import SeoScripts from "@/components/layout/SeoScripts";
import { seoMetadata } from "@/lib/api/seo";
import BestSeller from "@/components/home/BestSeller";
import Discounts from "@/components/home/Discounts";
import HeroSection from "@/components/home/HeroSection";
import Products from "@/components/home/Products";
import Blogs from "@/components/home/Blogs";
import Why from "@/components/home/Why";
import Categories from "@/components/home/Categories";
import {
  discountsFromHome,
  getHome,
  homeSection,
  whyFromHome,
} from "@/lib/api/cms";
import { getCategories } from "@/lib/api/categories";
import { listBlogs } from "@/lib/api/blogs";

export async function generateMetadata() {
  const { page } = await getHome();
  return page?.seo ? seoMetadata(page.seo) : {};
}

export default async function Home() {
  const [home, categories, blogs] = await Promise.all([
    getHome(),
    getCategories(),
    listBlogs(1, 3),
  ]);

  const slides = home.banners.home_hero.flatMap(({ image_url }) =>
    image_url ? [{ image: image_url }] : [],
  );

  return (
    <div>
      <SeoScripts seo={home.page?.seo} />
      <HeroSection key={slides.map(({ image }) => image).join()} apiSlides={slides} />
      <Categories
        categories={categories}
        heading={homeSection(home, "categories_heading")}
      />
      <Products
        products={home.new_arrivals.slice(0, 8)}
        heading={homeSection(home, "new_arrivals_heading")}
      />
      <Why why={whyFromHome(home)} />
      <BestSeller
        products={home.best_sellers.slice(0, 8)}
        heading={homeSection(home, "best_seller_heading")}
      />
      <Discounts banner={discountsFromHome(home)} />
      <Blogs blogs={blogs.data} heading={homeSection(home, "blogs_heading")} />
    </div>
  );
}
