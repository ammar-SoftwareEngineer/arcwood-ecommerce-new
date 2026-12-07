"use client";

import HeaderSection from "@/components/ui/HeaderSection";
import type { AboutSection } from "@/lib/api/about";
import Image from "next/image";
import { motion } from "framer-motion";

export default function AboutSectionRow({
  sectionAbout,
  reverse,
}: {
  sectionAbout: AboutSection;
  reverse: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-12 items-center gap-8 lg:gap-12 ${
        reverse ? "lg:[&>*:first-child]:order-2 bg-gray-100" : ""
      }`}
    >
      <div className="col-span-12 lg:col-span-6">
        <HeaderSection
          subtitle={sectionAbout.badge}
          title={sectionAbout.title}
          className={reverse ? "about-header px-4 pt-4" : "about-header"}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          <p
            className={`mt-10 text-base leading-7 text-neutral-600 md:text-lg ${
              reverse ? "px-8" : ""
            }`}
          >
            {sectionAbout.description}
          </p>
        </motion.div>
      </div>

      <div className="col-span-12 lg:col-span-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
        >
          {sectionAbout.image ? (
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-0 shadow-md">
              <Image
                src={sectionAbout.image ?? ""}
                alt={sectionAbout.image_alt}
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
          ) : null}
        </motion.div>
      </div>
    </div>
  );
}
