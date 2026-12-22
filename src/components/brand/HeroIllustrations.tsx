import React from "react";

export function LoginHeroIllustration() {
  return (
    <svg
      viewBox="0 0 640 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-full w-full object-cover"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bgGlow" x1="0" y1="0" x2="640" y2="500" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F58F84" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#7C1D1B" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="screenGrad" x1="120" y1="90" x2="520" y2="330" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#F1F5F9" stopOpacity="0.92" />
        </linearGradient>
        <pattern id="halftoneDots" x="0" y="0" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="3" r="1.6" fill="#FFFFFF" fillOpacity="0.22" />
        </pattern>
      </defs>

      {/* Atmospheric backdrop glow & bokeh circles */}
      <rect width="640" height="500" fill="url(#bgGlow)" />
      <circle cx="95" cy="90" r="64" fill="#FFFFFF" fillOpacity="0.09" />
      <circle cx="545" cy="80" r="88" fill="#FFFFFF" fillOpacity="0.08" />
      <circle cx="145" cy="400" r="52" fill="#FFFFFF" fillOpacity="0.07" />
      <circle cx="505" cy="360" r="44" fill="#FECDD3" fillOpacity="0.14" />

      {/* Bottom-right radial halftone dot-matrix fade */}
      <rect x="390" y="300" width="250" height="200" fill="url(#halftoneDots)" opacity="0.7" />

      {/* Laptop Chassis */}
      <rect x="108" y="88" width="424" height="266" rx="18" fill="#0F172A" fillOpacity="0.88" stroke="#FFFFFF" strokeOpacity="0.25" strokeWidth="2" />
      <rect x="122" y="102" width="396" height="238" rx="10" fill="url(#screenGrad)" />
      {/* Camera dot */}
      <circle cx="320" cy="95" r="2.5" fill="#94A3B8" />

      {/* Laptop Top Bar inside live classroom UI */}
      <rect x="122" y="102" width="396" height="30" rx="10" fill="#F8FAFC" />
      <circle cx="140" cy="117" r="4.5" fill="#EE4D62" />
      <circle cx="154" cy="117" r="4.5" fill="#F59E0B" />
      <circle cx="168" cy="117" r="4.5" fill="#10B981" />
      <rect x="210" y="111" width="160" height="12" rx="6" fill="#E2E8F0" />
      <rect x="444" y="109" width="58" height="16" rx="8" fill="#EE4D62" />
      <circle cx="454" cy="117" r="3" fill="#FFFFFF" />

      {/* Main Educator Video Tile */}
      <rect x="138" y="144" width="246" height="178" rx="10" fill="#FFF1F2" stroke="#FECDD3" strokeWidth="1.5" />
      {/* Educator avatar & whiteboard curve */}
      <path d="M162 288C184 252 246 252 268 288" fill="#EE4D62" fillOpacity="0.85" />
      <circle cx="215" cy="222" r="26" fill="#FCA5A5" />
      <circle cx="215" cy="218" r="22" fill="#FDBA74" />
      <path d="M194 214C196 198 232 196 236 214" fill="#1E293B" />
      {/* Whiteboard math curve inside educator tile */}
      <rect x="282" y="160" width="88" height="72" rx="8" fill="#FFFFFF" stroke="#E2E8F0" />
      <path d="M294 214C306 184 328 214 358 176" stroke="#1A84E6" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M294 220H358" stroke="#CBD5E1" strokeWidth="1.5" />
      <rect x="150" y="156" width="66" height="18" rx="9" fill="#0F172A" fillOpacity="0.72" />
      <text x="160" y="168" fill="#FFFFFF" fontSize="9" fontWeight="600" fontFamily="sans-serif">
        LIVE · Mentor
      </text>

      {/* Participant Grid (Right Side inside laptop) */}
      <rect x="396" y="144" width="108" height="54" rx="8" fill="#E0F2FE" stroke="#BAE6FD" />
      <circle cx="450" cy="166" r="11" fill="#38BDF8" />
      <path d="M432 194C438 182 462 182 468 194" fill="#0284C7" />

      <rect x="396" y="206" width="108" height="54" rx="8" fill="#ECFDF5" stroke="#A7F3D0" />
      <circle cx="450" cy="228" r="11" fill="#34D399" />
      <path d="M432 256C438 244 462 244 468 256" fill="#059669" />

      <rect x="396" y="268" width="108" height="54" rx="8" fill="#FEF3C7" stroke="#FDE68A" />
      <circle cx="450" cy="290" r="11" fill="#FBBF24" />
      <path d="M432 318C438 306 462 306 468 318" fill="#D97706" />

      {/* Laptop Base */}
      <path d="M74 354H566L544 374H96L74 354Z" fill="#E2E8F0" />
      <rect x="278" y="354" width="84" height="6" rx="3" fill="#94A3B8" />

      {/* Floating Glass Pill Badges */}
      <g>
        <rect x="70" y="220" width="124" height="40" rx="12" fill="#FFFFFF" fillOpacity="0.92" />
        <circle cx="92" cy="240" r="8" fill="#10B981" fillOpacity="0.2" />
        <circle cx="92" cy="240" r="4" fill="#10B981" />
        <text x="108" y="243" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="sans-serif">
          14 Timezones
        </text>
      </g>
      <g>
        <rect x="444" y="106" width="136" height="40" rx="12" fill="#FFFFFF" fillOpacity="0.92" />
        <circle cx="466" cy="126" r="8" fill="#1A84E6" fillOpacity="0.2" />
        <circle cx="466" cy="126" r="4" fill="#1A84E6" />
        <text x="482" y="129" fill="#0F172A" fontSize="11" fontWeight="700" fontFamily="sans-serif">
          AI Prep Ready
        </text>
      </g>
    </svg>
  );
}

export function DemoEmptyStateIllustration() {
  return (
    <svg
      viewBox="0 0 260 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto h-40 w-56"
      aria-hidden="true"
    >
      <ellipse cx="130" cy="156" rx="88" ry="12" fill="#E2E8F0" />
      <rect x="48" y="34" width="164" height="106" rx="14" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      <rect x="48" y="34" width="164" height="28" rx="14" fill="#F1F5F9" />
      <circle cx="68" cy="48" r="4" fill="#EE4D62" />
      <circle cx="82" cy="48" r="4" fill="#F59E0B" />
      <circle cx="96" cy="48" r="4" fill="#10B981" />
      {/* Calendar / Video slot silhouette */}
      <rect x="68" y="76" width="52" height="46" rx="8" fill="#FFF1F2" stroke="#FECDD3" strokeWidth="1.5" />
      <path d="M84 95L103 102L84 109V95Z" fill="#EE4D62" />
      <rect x="132" y="80" width="60" height="10" rx="5" fill="#E2E8F0" />
      <rect x="132" y="98" width="44" height="8" rx="4" fill="#F1F5F9" />
      <rect x="132" y="114" width="52" height="8" rx="4" fill="#F1F5F9" />
      {/* Floating check sparkle */}
      <circle cx="208" cy="42" r="16" fill="#0D94B0" fillOpacity="0.14" />
      <circle cx="208" cy="42" r="10" fill="#0D94B0" />
      <path d="M203.5 42L206.5 45L212.5 39" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
