import HeaderSection from "@/components/ui/HeaderSection";
import WhyFeatures from "@/components/why/WhyFeatures";
import type { WhyUsData } from "@/lib/api/cms";

type WhyUsProps = {
  why: WhyUsData | null;
};

export default function WhyUs({ why }: WhyUsProps) {
  if (!why) return null;

  const features = why.features.map((feature) => ({
    id: feature.id,
    icon: feature.icon,
    title: feature.title,
  }));

  return (
    <div className="pt-8">
      <div className="flex flex-col items-center justify-center">
        <HeaderSection subtitle={why.subtitle ?? ""} title={why.title ?? ""} />
        <WhyFeatures
          features={features}
          listClassName="grid grid-cols-12 gap-6 md:gap-24"
          itemClassName="col-span-6 flex items-center gap-3 md:col-span-3"
        />
      </div>
    </div>
  );
}
