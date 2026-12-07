"use client";

import { motion } from "framer-motion";
import { Link } from "@/i18n/navigation";

/** Brand CTA link used under home sections */
export default function ButtonMore({ href, text, className }: { href: string; text: string , className?: string }) {
  className = className || "";
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.4 }}
      transition={{ duration: 0.45, delay: 0.2 }}
      whileTap={{ scale: 0.98 }}
      className={`mx-auto mt-16 block w-fit ${className}`}
    >
      <Link href={href} className="cta inline-block">
        {text}
      </Link>
    </motion.div>
  );
}
