interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'h-7 w-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="14"
        fill="var(--surface)"
        stroke="var(--border-strong)"
        strokeWidth="2"
      />
      <path
        d="M18 46L30.5 31L20 18H28L34.5 26.2L41.5 18H46.5L36.8 29.8L47 46H39L32 34.8L25 46H18Z"
        fill="var(--fg)"
      />
      <path
        d="M35 28L46.5 15M46.5 15H39.5M46.5 15V22"
        stroke="var(--accent)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M24 14L32 10L40 14L32 18L24 14Z" fill="var(--accent)" fillOpacity="0.9" />
    </svg>
  );
}
