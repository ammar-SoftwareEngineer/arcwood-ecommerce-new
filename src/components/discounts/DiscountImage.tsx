import Image from "next/image";

type Props = {
  src: string;
  alt: string;
};

export default function DiscountImage({ src, alt }: Props) {
  return (
    <div className="reveal relative col-span-12 h-full min-h-[380px] w-full lg:col-span-7">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 1024px) 100vw, 50vw"
        className="h-full w-full object-cover"
        loading="lazy"
      />
    </div>
  );
}
