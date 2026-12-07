"use client";

import CategoryCard from "@/components/categories/CategoryCard";
import type { Category } from "@/lib/api/categories";
import { motion } from "framer-motion";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: 0.1 }}
    >
      <section className="hidden grid-cols-12 justify-items-center gap-8 md:grid">
        {categories.map((category, index) => (
          <CategoryCard
            key={category.id}
            category={category}
            index={index}
            variant="grid"
          />
        ))}
      </section>

      <section className="w-full overflow-visible px-4 pb-8 md:hidden">
        <Swiper
          modules={[Autoplay]}
          spaceBetween={0}
          slidesPerView="auto"
          loop
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          breakpoints={{
            480: { slidesPerView: 1, spaceBetween: 20 },
            640: { slidesPerView: 2, spaceBetween: 24 },
            1024: { slidesPerView: 3, spaceBetween: 28 },
            1400: { slidesPerView: 4, spaceBetween: 28 },
          }}
          className="category-swiper"
        >
          {categories.map((category, index) => (
            <SwiperSlide key={category.id}>
              <CategoryCard
                category={category}
                index={index}
                variant="slider"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </section>
    </motion.div>
  );
}
