"use client";

import { motion } from "framer-motion";
import HeaderSection from "@/components/ui/HeaderSection";
import WhyFeatures from "@/components/why/WhyFeatures";
import type { WhyUsData } from "@/lib/api/cms";

type WhyUsProps = {
  why: WhyUsData | null;
};

export default function WhyUs({ why }: WhyUsProps) {
  if (!why) return null;

  const features = why.features.map((feature) => ({
    id: feature.id,
    icon: feature.icon,
    title: feature.title,
  }));

  return (
    <div className="pt-8">
      <div className="flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, x: 0 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeaderSection subtitle={why.subtitle ?? ""} title={why.title ?? ""} />
        </motion.div>

        <WhyFeatures
          features={features}
          animated
          listClassName="grid grid-cols-12 md:gap-24 gap-6"
          itemClassName=" md:col-span-3 col-span-6 flex items-center gap-3"
        />
      </div>
    </div>
  );
}
