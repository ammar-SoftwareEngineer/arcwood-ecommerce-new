"use client";

import { motion } from "framer-motion";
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
    <motion.div
      className={
        variant === "grid"
          ? "col-span-12 sm:col-span-6 lg:col-span-4 xl:col-span-3"
          : "flex w-full justify-center"
      }
    >
      <Link href={productsPath({ category: category.slug })}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5, delay: index * 0.08 }}
          className="hex hex-outer relative h-[350px] w-[300px]"
        >
          <div className="hex-content bg-neutral-100">
            {category.image_url ? (
              <Image
                src={category.image_url}
                alt={category.name || ""}
                fill
                sizes="250px"
                className="object-cover"
                priority={index < 4}
              />
            ) : null}
          </div>

          <div className="innerBorder pointer-events-none absolute inset-0" />

          <div className="badge absolute inset-0 flex h-full w-full flex-col justify-center py-3 text-white">
            <p className="badgeName mx-auto w-fit bg-main px-3 py-1 text-center text-xl font-medium">
              {category.name}
            </p>
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
