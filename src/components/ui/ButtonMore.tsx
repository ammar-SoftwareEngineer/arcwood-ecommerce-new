import { Link } from "@/i18n/navigation";

/** Brand CTA link used under home sections */
export default function ButtonMore({
  href,
  text,
  className = "",
}: {
  href: string;
  text: string;
  className?: string;
}) {
  return (
    <div className={`reveal mx-auto mt-16 block w-fit ${className}`}>
      <Link href={href} className="cta inline-block">
        {text}
      </Link>
    </div>
  );
}
