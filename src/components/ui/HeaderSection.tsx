type Props = {
  subtitle: string;
  title: string;
  className?: string;
};

/** Section title — server-friendly CSS reveal (no framer-motion) */
export default function HeaderSection({ subtitle, title, className }: Props) {
  return (
    <div className={`header reveal ${className ?? ""}`}>
      <p className="subtitle">{subtitle}</p>
      <h2 className="title">{title}</h2>
      <div className="divider">
        <span className="line" />
        <span className="dot" />
        <span className="lineReverse" />
      </div>
    </div>
  );
}
