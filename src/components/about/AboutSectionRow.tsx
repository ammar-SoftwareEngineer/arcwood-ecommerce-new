import HeaderSection from "@/components/ui/HeaderSection";
import type { AboutSection } from "@/lib/api/cms";
import Image from "next/image";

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
        reverse ? "bg-gray-100 lg:[&>*:first-child]:order-2" : ""
      }`}
    >
      <div className="col-span-12 lg:col-span-6">
        <HeaderSection
          subtitle={sectionAbout.badge}
          title={sectionAbout.title}
          className={reverse ? "about-header px-4 pt-4" : "about-header"}
        />
        <p
          className={`reveal reveal-delay-1 mt-10 text-base leading-7 text-neutral-600 md:text-lg ${
            reverse ? "px-8" : ""
          }`}
        >
          {sectionAbout.description}
        </p>
      </div>

      <div className="col-span-12 lg:col-span-6">
        {sectionAbout.image ? (
          <div className="reveal reveal-delay-2 relative aspect-[4/3] w-full overflow-hidden shadow-md">
            <Image
              src={sectionAbout.image}
              alt={sectionAbout.image_alt}
              fill
              loading="lazy"
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
