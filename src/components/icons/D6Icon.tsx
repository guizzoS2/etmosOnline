type D6IconProps = {
  size?: number;
  className?: string;
};

/** A six-sided die showing five pips; inherits the text colour. */
export default function D6Icon({ size = 16, className }: D6IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="2" />
      <circle cx="8.25" cy="8.25" r="1.6" fill="currentColor" />
      <circle cx="15.75" cy="8.25" r="1.6" fill="currentColor" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
      <circle cx="8.25" cy="15.75" r="1.6" fill="currentColor" />
      <circle cx="15.75" cy="15.75" r="1.6" fill="currentColor" />
    </svg>
  );
}
