import Image from "next/image";

type Props = {
  primarySrc: string | null;
  secondarySrc: string | null;
  primaryAlt: string;
  secondaryAlt: string;
};

export default function WhyOverlappingImages({
  primarySrc,
  secondarySrc,
  primaryAlt,
  secondaryAlt,
}: Props) {
  return (
    <div className="relative h-[60vh] sm:h-[75vh] md:h-screen xl:h-[90vh] 2xl:h-screen">
      <div className="relative h-full w-full">
        {primarySrc ? (
          <div className="reveal relative aspect-3/4 w-[85%] overflow-hidden">
            <Image
              src={primarySrc}
              alt={primaryAlt || ""}
              loading="lazy"
              className="h-full w-full object-contain"
              width={500}
              height={500}
            />
          </div>
        ) : null}

        {secondarySrc ? (
          <div className="reveal reveal-delay-2 absolute inset-e-0 bottom-10 overflow-hidden border-4 border-white bg-neutral-100 shadow-lg md:bottom-24 md:w-[68%] lg:bottom-50 xl:bottom-24">
            <div className="relative w-full md:h-[320px]">
              <Image
                src={secondarySrc}
                alt={secondaryAlt || ""}
                loading="lazy"
                className="h-full w-full object-contain md:object-cover"
                width={500}
                height={500}
              />
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
