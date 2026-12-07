"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Scroll reveal — adds `.is-inview` then clears animation so hover transforms stay free. */
export default function RevealOnScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mark = (el: Element) => {
      el.classList.add("is-inview");
      const clearAnim = (event: Event) => {
        if (event.target !== el) return;
        (el as HTMLElement).style.animation = "none";
        el.removeEventListener("animationend", clearAnim);
      };
      el.addEventListener("animationend", clearAnim);
    };

    if (reduce) {
      document.querySelectorAll(".reveal").forEach((el) => {
        el.classList.add("is-inview");
        (el as HTMLElement).style.animation = "none";
      });
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          mark(entry.target);
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" },
    );

    const observeAll = () => {
      document.querySelectorAll(".reveal:not(.is-inview)").forEach((el) => io.observe(el));
    };

    observeAll();

    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}
