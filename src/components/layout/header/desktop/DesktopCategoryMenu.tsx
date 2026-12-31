"use client";

import { Link } from "@/i18n/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLayerGroup } from "@fortawesome/free-solid-svg-icons";
import type { HeaderItem } from "../types";

type DesktopCategoryMenuProps = {
  items: HeaderItem[];
  label: string;
  buttonClass: string;
};

export default function DesktopCategoryMenu({ items, label, buttonClass }: DesktopCategoryMenuProps) {
  return (
    <div className="group relative">
      <div
        className={`flex h-[70px] w-40 cursor-pointer items-center justify-center gap-1.5 rounded-0 bg-main text-lg font-medium text-white transition-all rtl:text-base ${buttonClass}`}
      >
        <FontAwesomeIcon icon={faLayerGroup} className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="invisible absolute start-full top-0 z-30 min-w-56 bg-white/95 p-2 opacity-0 shadow-lg transition-all duration-200 ltr:-translate-x-3 rtl:translate-x-3 group-hover:visible group-hover:translate-x-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-x-0 group-focus-within:opacity-100">
        <nav className="flex flex-col" aria-label={label}>
          {items.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex cursor-pointer items-center gap-2 rounded-0 px-3 py-2 text-base font-medium text-black/80 transition hover:bg-black/5 hover:text-main!"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
