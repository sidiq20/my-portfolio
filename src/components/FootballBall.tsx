"use client";

import { useId } from "react";

/**
 * Flat 2D rugby ball illustration, shared by the header logo, hero animations
 * and the scroll rail. Plump oval silhouette, four-panel leather seams and a
 * cream lace cord along the centre seam, printed in the site palette with
 * halftone shading.
 */
export function FootballBall({ className = "" }: { className?: string }) {
  const uid = useId().replace(/:/g, "");
  const clip = `rugby-clip-${uid}`;
  const dots = `rugby-dots-${uid}`;

  const silhouette =
    "M -134 0 C -118 -50 -66 -84 0 -84 C 66 -84 118 -50 134 0 C 118 50 66 84 0 84 C -66 84 -118 50 -134 0 Z";

  return (
    <svg viewBox="-140 -92 280 184" className={className} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d={silhouette} />
        </clipPath>
        <pattern id={dots} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.15" fill="#3b1c0a" />
        </pattern>
      </defs>

      <g clipPath={`url(#${clip})`}>
        {/* leather base */}
        <rect x="-140" y="-92" width="280" height="184" fill="#9a4f25" />

        {/* lighter end panels (four-panel construction) */}
        <path d="M -88 -86 C -104 -36 -104 36 -88 86 L -140 86 L -140 -86 Z" fill="#a75b2d" />
        <path d="M 88 -86 C 104 -36 104 36 88 86 L 140 86 L 140 -86 Z" fill="#a75b2d" />

        {/* end panel seams */}
        <g fill="none" stroke="#3b1c0a" strokeWidth="2.6" strokeOpacity="0.6" strokeLinecap="round">
          <path d="M -88 -82 C -104 -36 -104 36 -88 82" />
          <path d="M 88 -82 C 104 -36 104 36 88 82" />
        </g>

        {/* centre lace seam */}
        <path
          d="M -88 -5 C -40 -11 40 -11 88 -5"
          fill="none"
          stroke="#3b1c0a"
          strokeWidth="2.6"
          strokeOpacity="0.7"
          strokeLinecap="round"
        />

        {/* darker lower curve + halftone shading */}
        <path d="M -140 8 C -84 48 84 48 140 8 L 140 94 L -140 94 Z" fill="#3b1c0a" opacity="0.34" />
        <rect x="-140" y="34" width="280" height="60" fill={`url(#${dots})`} opacity="0.32" />

        {/* laces: dark under-stroke then cream cord */}
        <g strokeLinecap="round">
          <g stroke="#3b1c0a">
            <line x1="-34" y1="-4" x2="34" y2="-4" strokeWidth="8" />
            {[-24, -8, 8, 24].map((x) => (
              <line key={x} x1={x} y1="-16" x2={x} y2="9" strokeWidth="8" />
            ))}
          </g>
          <g stroke="#f5eedc">
            <line x1="-34" y1="-4" x2="34" y2="-4" strokeWidth="4.4" />
            {[-24, -8, 8, 24].map((x) => (
              <line key={x} x1={x} y1="-16" x2={x} y2="9" strokeWidth="4.4" />
            ))}
          </g>
        </g>

        {/* soft sheen along the top edge */}
        <path
          d="M -84 -46 C -58 -68 -28 -78 2 -79"
          fill="none"
          stroke="#f5eedc"
          strokeWidth="5"
          strokeLinecap="round"
          opacity="0.34"
        />
      </g>

      {/* ink outline */}
      <path d={silhouette} fill="none" stroke="#121212" strokeWidth="5.5" strokeLinejoin="round" />
    </svg>
  );
}
