/**
 * The mark: a road climbing from low ground to a star.
 *
 * It reads the same at 20px in a header and at favicon size, because the whole
 * idea is carried by one rising line rather than by detail — which is also why
 * it survives being drawn in a single colour.
 */
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-hidden
      className="shrink-0"
    >
      <defs>
        <linearGradient id="lg-road" x1="6" y1="42" x2="42" y2="8">
          <stop offset="0%" stopColor="#a06bff" />
          <stop offset="55%" stopColor="#f5c451" />
          <stop offset="100%" stopColor="#ffe9ae" />
        </linearGradient>
      </defs>

      <circle cx="24" cy="24" r="22" fill="#140e26" stroke="#2c2150" strokeWidth="1.5" />

      {/* the road: low, winding, then rising */}
      <path
        d="M9 38 C 16 38, 14 29, 21 28 C 28 27, 26 19, 33 16"
        stroke="url(#lg-road)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* what you are walking toward */}
      <path
        d="M36 9.5 L37.6 13.4 L41.5 13.9 L38.6 16.7 L39.4 20.6 L36 18.6 L32.6 20.6 L33.4 16.7 L30.5 13.9 L34.4 13.4 Z"
        fill="#f5c451"
      />
    </svg>
  );
}
