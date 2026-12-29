import { useId } from 'react';

export interface LogoPaletteOverride {
  cover: string;
  accent: string;
  paper: string;
  ink: string;
  line: string;
  lace: string;
}

interface BrandLogoProps {
  className?: string;
  size?: number;
  paletteOverride?: LogoPaletteOverride;
}

/**
 * Dynamic Lace & Bow journal logo for Dear Me.
 * Automatically recolors cover, bow, printed page, lace, and elastic band to match every vibe.
 */
export function BrandLogo({
  className = '',
  size = 34,
  paletteOverride,
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const clipId = `dearme-cover-${uid}`;

  const cover = paletteOverride?.cover ?? 'color-mix(in srgb, var(--db-accent) 48%, var(--db-paper))';
  const accent = paletteOverride?.accent ?? 'var(--db-accent)';
  const paper = paletteOverride?.paper ?? 'var(--db-paper)';
  const ink = paletteOverride?.ink ?? 'var(--db-ink)';
  const line = paletteOverride?.line ?? 'color-mix(in srgb, var(--db-ink) 22%, transparent)';
  const lace = paletteOverride?.lace ?? '#fffdf9';
  const bowFill = paletteOverride
    ? paletteOverride.paper
    : 'color-mix(in srgb, var(--db-accent) 18%, #ffffff)';
  const bowStroke = paletteOverride?.accent ?? 'var(--db-accent)';
  const wash = paletteOverride ? paletteOverride.accent : 'var(--db-accent)';

  return (
    <span
      className={`inline-flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block w-full h-full"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M11 9.5C11 7.567 12.567 6 14.5 6H46C49.866 6 53 9.134 53 13V51C53 54.866 49.866 58 46 58H14.5C12.567 58 11 56.433 11 54.5V9.5Z" />
          </clipPath>
        </defs>

        {/* Soft grounded shadow */}
        <rect x="11" y="7.5" width="42.5" height="52" rx="6.5" fill={ink} fillOpacity="0.08" />

        <g clipPath={`url(#${clipId})`}>
          {/* Solid hardcover colored by active vibe */}
          <rect x="11" y="6" width="42" height="52" fill={cover} />

          {/* Left vintage printed page strip */}
          <rect x="11" y="6" width="16.5" height="52" fill={paper} />

          {/* Subtle watercolor blush/accent smudges behind printed text */}
          <circle cx="17" cy="21" r="6" fill={wash} fillOpacity="0.18" />
          <circle cx="20" cy="41" r="5.5" fill={wash} fillOpacity="0.16" />

          {/* Printed heading & delicate horizontal text lines */}
          <rect x="13.5" y="10" width="10.5" height="2" rx="0.6" fill={ink} fillOpacity="0.72" />
          <g stroke={ink} strokeOpacity="0.45" strokeWidth="1" strokeLinecap="round">
            <line x1="13.5" y1="15" x2="24" y2="15" />
            <line x1="13.5" y1="18" x2="23" y2="18" />
            <line x1="13.5" y1="21" x2="24" y2="21" />
            <line x1="13.5" y1="24" x2="22.5" y2="24" />
            <line x1="13.5" y1="27" x2="24" y2="27" />
            <line x1="13.5" y1="30" x2="23.2" y2="30" />
            <line x1="13.5" y1="33" x2="24" y2="33" />
            <line x1="13.5" y1="36" x2="22" y2="36" />
            <line x1="13.5" y1="39" x2="24" y2="39" />
            <line x1="13.5" y1="42" x2="23.5" y2="42" />
            <line x1="13.5" y1="45" x2="24" y2="45" />
            <line x1="13.5" y1="48" x2="22.5" y2="48" />
            <line x1="13.5" y1="51" x2="24" y2="51" />
            <line x1="13.5" y1="54" x2="21.5" y2="54" />
          </g>

          {/* Left bound spine crease */}
          <rect x="11" y="6" width="1.8" height="52" fill={ink} fillOpacity="0.1" />

          {/* Vertical scalloped lace trim */}
          <path
            d="M23.5 6H30.2C32.1 7.2 32.1 9.5 30.2 10.7C32.1 11.9 32.1 14.2 30.2 15.4C32.1 16.6 32.1 18.9 30.2 20.1C32.1 21.3 32.1 23.6 30.2 24.8C32.1 26 32.1 28.3 30.2 29.5C32.1 30.7 32.1 33 30.2 34.2C32.1 35.4 32.1 37.7 30.2 38.9C32.1 40.1 32.1 42.4 30.2 43.6C32.1 44.8 32.1 47.1 30.2 48.3C32.1 49.5 32.1 51.8 30.2 53C32.1 54.2 32.1 56.5 30.2 58H23.5V6Z"
            fill={lace}
            fillOpacity="0.96"
            stroke={line}
            strokeWidth="0.6"
          />

          {/* Delicate lace eyelet dots */}
          <g fill={accent} fillOpacity="0.32">
            <circle cx="26.3" cy="9.5" r="0.7" />
            <circle cx="26.3" cy="14.2" r="0.7" />
            <circle cx="26.3" cy="18.9" r="0.7" />
            <circle cx="26.3" cy="23.6" r="0.7" />
            <circle cx="26.3" cy="28.3" r="0.7" />
            <circle cx="26.3" cy="35.6" r="0.7" />
            <circle cx="26.3" cy="40.3" r="0.7" />
            <circle cx="26.3" cy="45" r="0.7" />
            <circle cx="26.3" cy="49.7" r="0.7" />
            <circle cx="26.3" cy="54.4" r="0.7" />
          </g>

          {/* Fine stitched line along lace inner edge */}
          <line
            x1="28.5"
            y1="6"
            x2="28.5"
            y2="58"
            stroke={accent}
            strokeOpacity="0.28"
            strokeWidth="0.7"
            strokeDasharray="1.5 1.5"
          />

          {/* Right vertical elastic band */}
          <rect x="46" y="6" width="3.8" height="52" fill={lace} fillOpacity="0.92" />
          <line x1="46" y1="6" x2="46" y2="58" stroke={ink} strokeOpacity="0.16" strokeWidth="0.65" />
          <line x1="49.8" y1="6" x2="49.8" y2="58" stroke={ink} strokeOpacity="0.12" strokeWidth="0.65" />
        </g>

        {/* Outer crisp cover border */}
        <path
          d="M11 9.5C11 7.567 12.567 6 14.5 6H46C49.866 6 53 9.134 53 13V51C53 54.866 49.866 58 46 58H14.5C12.567 58 11 56.433 11 54.5V9.5Z"
          stroke={ink}
          strokeOpacity="0.22"
          strokeWidth="1.25"
        />

        {/* Dainty satin ribbon bow centered on the lace trim */}
        <g>
          <path
            d="M29.4 31.8L23.5 39.2L26.2 38.6L26.8 41.1L30.4 32.8Z"
            fill={bowFill}
            stroke={bowStroke}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M31.6 31.8L37.5 39.2L34.8 38.6L34.2 41.1L30.6 32.8Z"
            fill={bowFill}
            stroke={bowStroke}
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M29.8 31.2C26.5 27.6 22 27.8 22.3 31.2C22.6 34.4 27 33.9 29.8 31.2Z"
            fill={bowFill}
            stroke={bowStroke}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M31.2 31.2C34.5 27.6 39 27.8 38.7 31.2C38.4 34.4 34 33.9 31.2 31.2Z"
            fill={bowFill}
            stroke={bowStroke}
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <rect
            x="28.9"
            y="29.6"
            width="3.2"
            height="3.2"
            rx="1.2"
            fill={accent}
            stroke={bowStroke}
            strokeWidth="0.9"
          />
        </g>
      </svg>
    </span>
  );
}
