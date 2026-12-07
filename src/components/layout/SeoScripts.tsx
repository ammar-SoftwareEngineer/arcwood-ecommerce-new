import type { Seo } from "@/lib/api/seo";

export default function SeoScripts({ seo }: { seo?: Seo }) {
  return seo?.json_ld?.map((schema, index) => (
    <script
      key={index}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }}
    />
  ));
}
