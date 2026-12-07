import { Link } from "@/i18n/navigation";
import { IoIosArrowRoundForward } from "react-icons/io";
import Image from "next/image";

type CardParams = {
  title: string;
  image: string;
  description: string;
  href: string;
  imageAlt?: string;
  readmore?: string;
  className?: string;
};

export default function Cards({ params }: { params: CardParams }) {
  const { title, image, description, href, imageAlt, readmore, className } = params;

  return (
    <div className={`reveal ${className ?? ""}`}>
      <article className="group overflow-hidden bg-white transition duration-300 hover:-translate-y-2.5 hover:shadow-md">
        <Link href={href}>
          {image ? (
            <div className="relative h-[380px] w-full overflow-hidden">
              <Image
                src={image}
                alt={imageAlt ?? title}
                fill
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            </div>
          ) : (
            <span className="px-3 text-center text-sm text-neutral-400">{title}</span>
          )}
          <div className="space-y-3 p-5">
            <div>
              <h3 className="text-xl font-semibold text-main">{title}</h3>
              <p className="line-clamp-3 text-sm leading-6 text-black/70">{description}</p>
            </div>
            <div className="flex items-center text-base font-medium text-main transition-colors group-hover:text-(--primary)">
              <span>{readmore}</span>
              <IoIosArrowRoundForward
                size={20}
                className="ms-1 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                aria-hidden
              />
            </div>
          </div>
        </Link>
      </article>
    </div>
  );
}
