"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Product } from "@/lib/api/products";
import ProductCard from "./ProductCard";
import { IoIosArrowRoundBack, IoIosArrowRoundForward } from "react-icons/io";
import type { Swiper as SwiperInstance } from "swiper";
import "swiper/css";
import "swiper/css/navigation";

export default function ProductGrid({ products = [] }: { products?: Product[] }) {
  const locale = useLocale();
  const swiper = useRef<SwiperInstance | null>(null);
  const isAr = locale === "ar";

  if (products.length === 0) return null;

  return (
    <section aria-label="Products slider" className="products-swiper reveal relative">
      <Swiper
        modules={[Autoplay]}
        dir={isAr ? "rtl" : "ltr"}
        spaceBetween={40}
        slidesPerView={1}
        grabCursor
        onSwiper={(instance) => {
          swiper.current = instance;
        }}
        loop={products.length >= 4}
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
        className="overflow-visible"
      >
        {products.map((product) => (
          <SwiperSlide key={product.id}>
            <div className="h-full pb-1">
              <ProductCard item={product} />
            </div>
          </SwiperSlide>
        ))}

        <div className="swiper-buttons hidden md:block">
          <button
            onClick={() => swiper.current?.slideNext()}
            type="button"
            className="swiper-button-next cursor-pointer"
            aria-label="Next products"
          >
            {isAr ? <IoIosArrowRoundBack size={20} /> : <IoIosArrowRoundForward size={20} />}
          </button>
          <button
            onClick={() => swiper.current?.slidePrev()}
            type="button"
            className="swiper-button-prev cursor-pointer"
            aria-label="Previous products"
          >
            {isAr ? <IoIosArrowRoundForward size={20} /> : <IoIosArrowRoundBack size={20} />}
          </button>
        </div>
      </Swiper>
    </section>
  );
}
