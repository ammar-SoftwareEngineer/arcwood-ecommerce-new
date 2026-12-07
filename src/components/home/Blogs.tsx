import HeaderSection from "@/components/ui/HeaderSection";
import ButtonMore from "@/components/ui/ButtonMore";
import Cards from "@/components/ui/Cards";
import type { Blog } from "@/lib/api/blogs";
import type { PageSection } from "@/lib/api/cms";
import { getLocale, getTranslations } from "next-intl/server";

type Props = {
  blogs: Blog[];
  heading?: PageSection | null;
};

export default async function Blogs({ blogs, heading }: Props) {
  const t = await getTranslations("home");
  const locale = await getLocale();
  const readmore = locale === "ar" ? "اقرأ المزيد" : "Read more";

  if (blogs.length === 0) return null;

  return (
    <section className="blogs-section py-12">
      <div className="container mx-auto px-8 py-12 lg:px-6 xl:px-16">
        <HeaderSection
          subtitle={heading?.eyebrow ?? t("blogs.subtitle")}
          title={heading?.title ?? t("blogs.title")}
        />
        <div className="grid grid-cols-12 gap-6">
          {blogs.slice(0, 3).map((blog, index) => (
            <div key={blog.id} className="col-span-12 md:col-span-6 lg:col-span-4">
              <Cards
                params={{
                  title: blog.title,
                  description: blog.description,
                  image: blog.image,
                  imageAlt: blog.imageAlt,
                  href: blog.href,
                  readmore,
                  className: `reveal-delay-${Math.min(index, 7)}`,
                }}
              />
            </div>
          ))}
        </div>
        <ButtonMore href="/blogs" text={t("cta.viewAllBlogs")} />
      </div>
    </section>
  );
}
