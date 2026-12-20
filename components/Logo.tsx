/**
 * Platevue mark: a plate (ring + centre dot) with an orbit arrow, plus the wordmark.
 * The ring uses currentColor; pass `onDark` to switch the centre dot to jollof-light.
 */
export function LogoMark({
  size = 32,
  onDark = false,
  className,
  title,
}: {
  size?: number;
  onDark?: boolean;
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <circle cx="24" cy="24" r="13" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="24" cy="24" r="5.5" fill={onDark ? "#E4572E" : "#C8441F"} />
      <path
        d="M5 29 A20 8 -15 0 0 41 17"
        fill="none"
        stroke="#F2B33D"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {size >= 24 && (
        <path
          d="M36 13.5 L41.5 17 L36.5 21"
          fill="none"
          stroke="#F2B33D"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

export function Logo({
  size = 32,
  onDark = false,
  className = "",
}: {
  size?: number;
  onDark?: boolean;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} onDark={onDark} />
      <span
        className="font-display font-extrabold leading-none tracking-tight"
        style={{ fontSize: size * 0.7 }}
      >
        platevue
      </span>
    </span>
  );
}
