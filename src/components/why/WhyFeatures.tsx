import { whyFeatureIcons } from "./whyFeatureIcons";

type Feature = { id: number; icon: string; title: string };

type Props = {
  features: Feature[];
  listClassName?: string;
  itemClassName?: string;
};

export default function WhyFeatures({
  features,
  listClassName,
  itemClassName,
}: Props) {
  return (
    <ul className={listClassName}>
      {features.map((feature, index) => {
        const Icon = whyFeatureIcons[feature.icon as keyof typeof whyFeatureIcons];
        if (!Icon) return null;

        return (
          <li
            key={feature.id}
            className={`reveal reveal-delay-${Math.min(index, 7)} ${itemClassName ?? ""}`}
          >
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center text-(--primary)"
              aria-hidden
            >
              <Icon className="h-10 w-10" aria-hidden />
            </span>
            <span className="text-lg font-medium text-neutral-800">{feature.title}</span>
          </li>
        );
      })}
    </ul>
  );
}
