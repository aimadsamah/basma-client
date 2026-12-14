const IslamicPatternBg = ({
  variant = "light",
}: {
  variant?: "light" | "dark";
}) => {
  const strokeColor =
    variant === "dark"
      ? "rgba(255, 255, 255, 0.14)"
      : "rgba(5, 150, 105, 0.09)";
  const accentColor =
    variant === "dark"
      ? "rgba(255, 255, 255, 0.22)"
      : "rgba(13, 148, 136, 0.14)";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Trame géométrique fine répétée (étoiles à 8 branches & entrelacs) */}
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id={`islamic-star-grid-${variant}`}
            width="96"
            height="96"
            patternUnits="userSpaceOnUse"
          >
            {/* Carré extérieur fin */}
            <path
              d="M0 48 L48 0 L96 48 L48 96 Z"
              fill="none"
              stroke={strokeColor}
              strokeWidth="0.8"
            />
            {/* Carré droit superposé (forme l'étoile à 8 branches) */}
            <rect
              x="14"
              y="14"
              width="68"
              height="68"
              fill="none"
              stroke={strokeColor}
              strokeWidth="0.8"
            />
            {/* Étoile centrale délicate */}
            <polygon
              points="48,24 55,41 72,48 55,55 48,72 41,55 24,48 41,41"
              fill="none"
              stroke={accentColor}
              strokeWidth="0.9"
            />
            {/* Petit point central */}
            <circle cx="48" cy="48" r="1.5" fill={accentColor} />
          </pattern>
        </defs>

        <rect
          width="100%"
          height="100%"
          fill={`url(#islamic-star-grid-${variant})`}
        />
      </svg>

      {/* Grande rosace géométrique en filigrane dans le coin supérieur droit */}
      <svg
        viewBox="0 0 400 400"
        className="absolute -top-24 -right-24 h-72 w-72 sm:h-[420px] sm:w-[420px] opacity-60"
        fill="none"
      >
        <g stroke={accentColor} strokeWidth="1">
          <circle cx="200" cy="200" r="170" strokeDasharray="4 6" />
          <circle cx="200" cy="200" r="135" />
          <rect x="105" y="105" width="190" height="190" />
          <rect
            x="105"
            y="105"
            width="190"
            height="190"
            transform="rotate(45 200 200)"
          />
          <rect
            x="130"
            y="130"
            width="140"
            height="140"
            transform="rotate(22.5 200 200)"
          />
          <rect
            x="130"
            y="130"
            width="140"
            height="140"
            transform="rotate(67.5 200 200)"
          />
          <circle cx="200" cy="200" r="45" />
        </g>
      </svg>
    </div>
  );
};

export default IslamicPatternBg;
