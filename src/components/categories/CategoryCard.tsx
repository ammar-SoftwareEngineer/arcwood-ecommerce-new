import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Category } from "@/lib/api/categories";
import { productsPath } from "@/lib/products/product-query";

type Props = {
  category: Category;
  variant: "grid" | "slider";
  index: number;
};

export default function CategoryCard({ category, variant, index }: Props) {
  return (
    <div
      className={
        variant === "grid"
          ? "col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3"
          : "flex w-full justify-center"
      }
    >
      <div className={`reveal reveal-delay-${Math.min(index, 7)}`}>
        <Link href={productsPath({ category: category.slug })}>
          <div className="hex hex-outer relative h-[350px] w-[300px]">
            <div className="hex-content bg-neutral-100">
              {category.image_url ? (
                <Image
                  src={category.image_url}
                  alt={category.name || ""}
                  fill
                  sizes="250px"
                  className="object-cover"
                  priority={index < 2}
                />
              ) : null}
            </div>

            <div className="innerBorder pointer-events-none absolute inset-0" />

            <div className="badge text-white">
              <p className="badgeName w-fit max-w-[80%] bg-main px-3 py-1 text-center text-xl font-medium">
                {category.name}
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}
