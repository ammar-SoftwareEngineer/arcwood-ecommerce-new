"use client";

import { useRef } from "react";
import { useLocale } from "next-intl";
import { Autoplay, Navigation } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Product } from "@/lib/api/products";
import ProductCard from "./ProductCard";

import "swiper/css";
import "swiper/css/navigation";
import { IoIosArrowRoundBack, IoIosArrowRoundForward } from "react-icons/io";
import { motion } from "framer-motion";

export default function ProductGrid({
  products = [],

}: {
  products?: Product[];

}) {
  const locale = useLocale();
  const prevButtonRef = useRef<HTMLButtonElement | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement | null>(null);
  const loopEnabled = products.length >= 8;

  if (products.length === 0) return null;

  return (
    <motion.section initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: 0.1 }} aria-label="Products slider" className="products-swiper  ">
      <Swiper
        modules={[Autoplay, Navigation]}
        dir={locale === "ar" ? "rtl" : "ltr"}
        spaceBetween={40}
        slidesPerView={1}
        grabCursor
        navigation={{
          nextEl: nextButtonRef.current,
          prevEl: prevButtonRef.current,
        }}
        onBeforeInit={(swiper) => {
          const navigationOptions = swiper.params.navigation;
          if (!navigationOptions || navigationOptions === true) return;
          navigationOptions.prevEl = prevButtonRef.current;
          navigationOptions.nextEl = nextButtonRef.current;
        }}
        loop={loopEnabled}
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
        observer
        observeParents
        className=" overflow-visible"
      >
        {products.map((product) => (
          <SwiperSlide key={product.id}>

            <div className="h-full  pb-1">
              <ProductCard item={product} />
            </div>

          </SwiperSlide>
        ))}
        <div className="swiper-buttons md:block hidden ">
          <button ref={nextButtonRef} type="button" className="swiper-button-next cursor-pointer" aria-label="Next products">
            {locale === "ar" ? <IoIosArrowRoundBack size={20} /> : <IoIosArrowRoundForward size={20} />}
          </button>
          <button ref={prevButtonRef} type="button" className="swiper-button-prev cursor-pointer" aria-label="Previous products">
            {locale === "ar" ? <IoIosArrowRoundForward size={20} /> : <IoIosArrowRoundBack size={20} />}
          </button>
        </div>

      </Swiper>
    </motion.section>
  );
}
