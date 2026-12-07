import Image from "next/image";
import { getLocale } from "next-intl/server";
import { getPartners } from "@/lib/api/partners";

export default async function Partners() {
  const ar = (await getLocale()) === "ar";
  const partners = await getPartners();
  if (!partners.length) return null;

  return (
    <section className="container mx-auto px-8 py-12">
      <h2 className="mb-6 text-2xl font-semibold">{ar ? "شركاؤنا" : "Our partners"}</h2>
      <ul className="flex flex-wrap gap-6">
        {partners.map((partner) => (
          <li key={partner.id} className="flex items-center gap-3">
            {partner.logo_url && <Image src={partner.logo_url} alt="" width={64} height={48} className="object-contain" />}
            {partner.url ? <a className="text-main underline" href={partner.url}>{partner.name}</a> : partner.name}
          </li>
        ))}
      </ul>
    </section>
  );
}
