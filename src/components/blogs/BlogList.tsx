import Cards from "@/components/ui/Cards";
import type { Blog } from "@/lib/api/blogs";

type BlogListProps = {
  posts: Blog[];
  isAr: boolean;
  readmore?: string;
};

export default function BlogList({
  posts,
  isAr,
  readmore = isAr ? "اقرأ المزيد" : "Read more",
}: BlogListProps) {
  return (
    <div className="grid grid-cols-12 gap-6">
      {posts.map((post) => (
        <article key={post.id} className="col-span-12 md:col-span-4">
          <Cards
            params={{
              title: post.title,
              description: post.description,
              image: post.image,
              imageAlt: post.imageAlt,
              href: post.href,
              readmore,
            }}
          />
        </article>
      ))}
    </div>
  );
}
