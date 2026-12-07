"use client";

import CategoryCard from "@/components/categories/CategoryCard";
import type { Category } from "@/lib/api/categories";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";

export default function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <div>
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

      <section className="reveal w-full overflow-visible px-4 pb-8 md:hidden">
        <Swiper
          modules={[Autoplay]}
          spaceBetween={20}
          slidesPerView={1}
          loop={categories.length > 1}
          autoplay={{
            delay: 3500,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          breakpoints={{
            480: { slidesPerView: 1, spaceBetween: 20 },
            640: { slidesPerView: 2, spaceBetween: 24 },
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
    </div>
  );
}
