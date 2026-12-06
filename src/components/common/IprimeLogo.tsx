'use client';

import React, { useId } from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const IprimeLogo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const uid = useId().replace(/:/g, ''); // Generate unique SVG ID to prevent DOM collision

  const sizeMap = {
    sm: 'w-8 h-8 max-w-[32px] max-h-[32px]',
    md: 'w-11 h-11 max-w-[44px] max-h-[44px]',
    lg: 'w-14 h-14 max-w-[56px] max-h-[56px]',
    xl: 'w-20 h-20 max-w-[80px] max-h-[80px]',
  };

  const dimensions = sizeMap[size] || sizeMap.md;

  const silverGradId = `silverGradient_${uid}`;
  const redGlossGradId = `redGlossGradient_${uid}`;
  const darkGlossGradId = `darkGlossGradient_${uid}`;
  const carbonPatId = `carbonPattern_${uid}`;
  const sheenGradId = `sheen_${uid}`;
  const arcTopId = `textArcTop_${uid}`;
  const arcBottomId = `textArcBottom_${uid}`;

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden ${dimensions} ${className}`}>
      <svg
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full object-contain block drop-shadow-md"
        style={{ maxWidth: '100%', maxHeight: '100%' }}
      >
        <defs>
          {/* Metallic Outer Ring Gradient */}
          <linearGradient id={silverGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="20%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#ffffff" />
            <stop offset="80%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#f8fafc" />
          </linearGradient>

          {/* Red Emblem Glossy Gradient */}
          <linearGradient id={redGlossGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff1e1e" />
            <stop offset="35%" stopColor="#f43f5e" />
            <stop offset="70%" stopColor="#e11d48" />
            <stop offset="100%" stopColor="#9f1239" />
          </linearGradient>

          {/* Dark Metallic Bottom Parallelogram Gradient */}
          <linearGradient id={darkGlossGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#475569" />
            <stop offset="50%" stopColor="#0f172a" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>

          {/* Carbon Fiber Pattern Background */}
          <pattern id={carbonPatId} width="6" height="6" patternUnits="userSpaceOnUse">
            <rect width="3" height="3" fill="#1e293b" />
            <rect x="3" width="3" height="3" fill="#0f172a" />
            <rect y="3" width="3" height="3" fill="#0f172a" />
            <rect x="3" y="3" width="3" height="3" fill="#1e293b" />
          </pattern>

          {/* Sheen Highlight Overlay */}
          <linearGradient id={sheenGradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Text Arc Paths */}
          <path id={arcTopId} d="M 30,100 A 70,70 0 1,1 170,100" fill="none" />
          <path id={arcBottomId} d="M 170,100 A 70,70 0 0,1 30,100" fill="none" />
        </defs>

        {/* Outer Red Frame Jagged Ring */}
        <circle cx="100" cy="100" r="97" fill="#e11d48" />
        <circle cx="100" cy="100" r="93" fill="#090d16" />

        {/* Outer Silver Metallic Bezel Ring */}
        <circle cx="100" cy="100" r="89" stroke={`url(#${silverGradId})`} strokeWidth="7" />
        <circle cx="100" cy="100" r="82" fill="#020617" />
        <circle cx="100" cy="100" r="78" fill={`url(#${carbonPatId})`} stroke="#475569" strokeWidth="2" />

        {/* Center Inner Silver Ring */}
        <circle cx="100" cy="100" r="62" stroke={`url(#${silverGradId})`} strokeWidth="4.5" />

        {/* Bottom Dark Parallelogram Emblem */}
        <path
          d="M 55 108 L 132 108 L 112 148 L 35 148 Z"
          fill={`url(#${darkGlossGradId})`}
          stroke={`url(#${silverGradId})`}
          strokeWidth="3.5"
        />

        {/* Top Glossy Red Parallelogram Emblem */}
        <path
          d="M 68 50 L 165 50 L 125 115 L 28 115 Z"
          fill={`url(#${redGlossGradId})`}
          stroke="#ffffff"
          strokeWidth="4"
        />

        {/* Diagonal Gloss Light Sheen on Red Emblem */}
        <path
          d="M 68 50 L 165 50 L 140 85 L 50 85 Z"
          fill={`url(#${sheenGradId})`}
          opacity="0.4"
        />

        {/* Curved Text Arc for IPRIME APPAREL SPORTS */}
        <text fill="#ffffff" fontSize="13" fontWeight="900" fontFamily="sans-serif" letterSpacing="2">
          <textPath href={`#${arcTopId}`} startOffset="50%" textAnchor="middle">
            IPRIME
          </textPath>
        </text>

        <text fill="#ffffff" fontSize="8.5" fontWeight="800" fontFamily="sans-serif" letterSpacing="1.5">
          <textPath href={`#${arcBottomId}`} startOffset="50%" textAnchor="middle">
            APPAREL • SPORTS
          </textPath>
        </text>
      </svg>
    </div>
  );
};
