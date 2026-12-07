import { getHomeSection } from "@/lib/api/cms";
import HeaderSection from "../ui/HeaderSection";
import ButtonMore from "../ui/ButtonMore";
import Cards from "../ui/Cards";
import { getLocale, getTranslations } from "next-intl/server";
import { listBlogs } from "@/lib/api/blogs";

export default async function Blogs() {
  const t = await getTranslations("home");
  const heading = await getHomeSection("blogs_heading");
  const locale = await getLocale();
  const isAr = locale === "ar";
  const { data } = await listBlogs(1, 3);
  const readmore = isAr ? "اقرأ المزيد" : "Read more";

  if (data.length === 0) return null;

  return (
    <section className="blogs-section py-12">
      <div className="container mx-auto px-8 py-12 lg:px-6 xl:px-16">
        <HeaderSection
          subtitle={heading?.eyebrow ?? t("blogs.subtitle")}
          title={heading?.title ?? t("blogs.title")}
        />
        <div className="grid grid-cols-12 gap-6">
          {data.map((blog, index) => {
            if (index >= 3) return null;

            return (
              <div key={blog.id} className="col-span-12 md:col-span-6 lg:col-span-4">
                <Cards
                  params={{
                    title: blog.title,
                    description: blog.description,
                    image: blog.image,
                    imageAlt: blog.imageAlt,
                    href: blog.href,
                    readmore,
                  }}
                />
              </div>
            );
          })}
        </div>
        <ButtonMore href="/blogs" text={t("cta.viewAllBlogs")} />
      </div>
    </section>
  );
}
