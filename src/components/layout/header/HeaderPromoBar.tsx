type HeaderPromoBarProps = {
  promoText: string;
  topBarClass: string;
};

const PromosRepeat = 2;

/** Marquee promo strip — server-safe, no client JS */
export default function HeaderPromoBar({
  promoText,
  topBarClass,
}: HeaderPromoBarProps) {
  return (
    <div className={`border-b ${topBarClass}`}>
      <div className="header-promo-viewport">
        <div className="header-promo-rail">
          {Array.from({ length: PromosRepeat }).map((_, index) => (
            <div
              key={index}
              className="header-promo-set"
              aria-hidden={index > 0 || undefined}
            >
              <p className="header-promo-item">{promoText}</p>
              <p className="header-promo-item" aria-hidden>
                {promoText}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
