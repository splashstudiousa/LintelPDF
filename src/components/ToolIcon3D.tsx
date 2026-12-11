import React, { useId } from 'react';
import { ToolId } from '../types/pdf';

interface ToolIcon3DProps {
  toolId: ToolId;
  size?: 'md' | 'lg';
}

interface Palette3D {
  topFrom: string;
  topMid: string;
  topTo: string;
  extrudeFrom: string;
  extrudeTo: string;
  glow: string;
  glowStrong: string;
  accent: string;
  accentBright: string;
  accentDark: string;
  soft: string;
  rimTint: string;
}

const PALETTES: Record<ToolId, Palette3D> = {
  merge: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(255, 228, 230, 0.72)',
    topTo: 'rgba(254, 205, 211, 0.62)',
    extrudeFrom: '#FB7185',
    extrudeTo: '#E11D48',
    glow: 'rgba(229, 50, 45, 0.36)',
    glowStrong: 'rgba(229, 50, 45, 0.56)',
    accent: '#E5322D',
    accentBright: '#FF6B66',
    accentDark: '#991B1B',
    soft: '#FCA5A5',
    rimTint: 'rgba(244, 63, 94, 0.28)',
  },
  split: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(254, 226, 226, 0.72)',
    topTo: 'rgba(254, 202, 202, 0.62)',
    extrudeFrom: '#F43F5E',
    extrudeTo: '#BE123C',
    glow: 'rgba(225, 29, 72, 0.34)',
    glowStrong: 'rgba(225, 29, 72, 0.52)',
    accent: '#E5322D',
    accentBright: '#FB7185',
    accentDark: '#881337',
    soft: '#FDA4AF',
    rimTint: 'rgba(225, 29, 72, 0.26)',
  },
  compress: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(209, 250, 229, 0.72)',
    topTo: 'rgba(167, 243, 208, 0.60)',
    extrudeFrom: '#34D399',
    extrudeTo: '#059669',
    glow: 'rgba(16, 185, 129, 0.34)',
    glowStrong: 'rgba(16, 185, 129, 0.54)',
    accent: '#16A34A',
    accentBright: '#34D399',
    accentDark: '#065F46',
    soft: '#6EE7B7',
    rimTint: 'rgba(16, 185, 129, 0.28)',
  },
  sign: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(219, 234, 254, 0.74)',
    topTo: 'rgba(191, 219, 254, 0.64)',
    extrudeFrom: '#60A5FA',
    extrudeTo: '#1D4ED8',
    glow: 'rgba(37, 99, 235, 0.35)',
    glowStrong: 'rgba(37, 99, 235, 0.55)',
    accent: '#2563EB',
    accentBright: '#60A5FA',
    accentDark: '#1E3A8A',
    soft: '#93C5FD',
    rimTint: 'rgba(59, 130, 246, 0.28)',
  },
  organize: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(255, 237, 213, 0.74)',
    topTo: 'rgba(254, 215, 170, 0.62)',
    extrudeFrom: '#FB923C',
    extrudeTo: '#C2410C',
    glow: 'rgba(234, 88, 12, 0.34)',
    glowStrong: 'rgba(234, 88, 12, 0.54)',
    accent: '#EA580C',
    accentBright: '#FB923C',
    accentDark: '#9A3412',
    soft: '#FDBA74',
    rimTint: 'rgba(249, 115, 22, 0.28)',
  },
  rotate: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(237, 233, 254, 0.74)',
    topTo: 'rgba(221, 214, 254, 0.64)',
    extrudeFrom: '#A78BFA',
    extrudeTo: '#6D28D9',
    glow: 'rgba(124, 58, 237, 0.34)',
    glowStrong: 'rgba(124, 58, 237, 0.54)',
    accent: '#7C3AED',
    accentBright: '#A78BFA',
    accentDark: '#4C1D95',
    soft: '#C4B5FD',
    rimTint: 'rgba(139, 92, 246, 0.28)',
  },
  'remove-pages': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(254, 226, 226, 0.72)',
    topTo: 'rgba(254, 202, 202, 0.64)',
    extrudeFrom: '#F87171',
    extrudeTo: '#B91C1C',
    glow: 'rgba(220, 38, 38, 0.34)',
    glowStrong: 'rgba(220, 38, 38, 0.52)',
    accent: '#DC2626',
    accentBright: '#F87171',
    accentDark: '#7F1D1D',
    soft: '#FCA5A5',
    rimTint: 'rgba(220, 38, 38, 0.26)',
  },
  'pdf-to-jpg': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(254, 243, 199, 0.76)',
    topTo: 'rgba(253, 230, 138, 0.62)',
    extrudeFrom: '#FBBF24',
    extrudeTo: '#B45309',
    glow: 'rgba(217, 119, 6, 0.34)',
    glowStrong: 'rgba(217, 119, 6, 0.52)',
    accent: '#D97706',
    accentBright: '#FBBF24',
    accentDark: '#78350F',
    soft: '#FCD34D',
    rimTint: 'rgba(245, 158, 11, 0.28)',
  },
  'jpg-to-pdf': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(254, 243, 199, 0.76)',
    topTo: 'rgba(253, 211, 130, 0.62)',
    extrudeFrom: '#F59E0B',
    extrudeTo: '#B45309',
    glow: 'rgba(217, 119, 6, 0.35)',
    glowStrong: 'rgba(217, 119, 6, 0.55)',
    accent: '#D97706',
    accentBright: '#FBBF24',
    accentDark: '#78350F',
    soft: '#FCD34D',
    rimTint: 'rgba(217, 119, 6, 0.28)',
  },
  'pdf-to-markdown': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(224, 242, 254, 0.76)',
    topTo: 'rgba(186, 230, 253, 0.64)',
    extrudeFrom: '#38BDF8',
    extrudeTo: '#0369A1',
    glow: 'rgba(2, 132, 199, 0.35)',
    glowStrong: 'rgba(2, 132, 199, 0.55)',
    accent: '#0284C7',
    accentBright: '#38BDF8',
    accentDark: '#0C4A6E',
    soft: '#7DD3FC',
    rimTint: 'rgba(14, 165, 233, 0.28)',
  },
  redact: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(219, 234, 254, 0.74)',
    topTo: 'rgba(191, 219, 254, 0.64)',
    extrudeFrom: '#3B82F6',
    extrudeTo: '#1E40AF',
    glow: 'rgba(29, 78, 216, 0.34)',
    glowStrong: 'rgba(29, 78, 216, 0.52)',
    accent: '#1D4ED8',
    accentBright: '#60A5FA',
    accentDark: '#172554',
    soft: '#93C5FD',
    rimTint: 'rgba(29, 78, 216, 0.28)',
  },
  compare: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(219, 234, 254, 0.74)',
    topTo: 'rgba(191, 219, 254, 0.64)',
    extrudeFrom: '#60A5FA',
    extrudeTo: '#1D4ED8',
    glow: 'rgba(37, 99, 235, 0.34)',
    glowStrong: 'rgba(37, 99, 235, 0.54)',
    accent: '#2563EB',
    accentBright: '#60A5FA',
    accentDark: '#1E3A8A',
    soft: '#93C5FD',
    rimTint: 'rgba(37, 99, 235, 0.28)',
  },
  grayscale: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(220, 252, 231, 0.74)',
    topTo: 'rgba(187, 247, 208, 0.62)',
    extrudeFrom: '#22C55E',
    extrudeTo: '#15803D',
    glow: 'rgba(21, 128, 61, 0.32)',
    glowStrong: 'rgba(21, 128, 61, 0.50)',
    accent: '#15803D',
    accentBright: '#4ADE80',
    accentDark: '#14532D',
    soft: '#86EFAC',
    rimTint: 'rgba(21, 128, 61, 0.26)',
  },
  watermark: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(237, 233, 254, 0.74)',
    topTo: 'rgba(221, 214, 254, 0.64)',
    extrudeFrom: '#A78BFA',
    extrudeTo: '#6D28D9',
    glow: 'rgba(124, 58, 237, 0.34)',
    glowStrong: 'rgba(124, 58, 237, 0.54)',
    accent: '#7C3AED',
    accentBright: '#A78BFA',
    accentDark: '#4C1D95',
    soft: '#DDD6FE',
    rimTint: 'rgba(124, 58, 237, 0.28)',
  },
  'page-numbers': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(243, 232, 255, 0.74)',
    topTo: 'rgba(233, 213, 255, 0.64)',
    extrudeFrom: '#C084FC',
    extrudeTo: '#7E22CE',
    glow: 'rgba(147, 51, 234, 0.34)',
    glowStrong: 'rgba(147, 51, 234, 0.54)',
    accent: '#7C3AED',
    accentBright: '#C084FC',
    accentDark: '#581C87',
    soft: '#D8B4FE',
    rimTint: 'rgba(147, 51, 234, 0.28)',
  },
  crop: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(224, 231, 255, 0.74)',
    topTo: 'rgba(199, 210, 254, 0.64)',
    extrudeFrom: '#818CF8',
    extrudeTo: '#3730A3',
    glow: 'rgba(79, 70, 229, 0.34)',
    glowStrong: 'rgba(79, 70, 229, 0.54)',
    accent: '#4F46E5',
    accentBright: '#818CF8',
    accentDark: '#312E81',
    soft: '#A5B4FC',
    rimTint: 'rgba(79, 70, 229, 0.28)',
  },
  metadata: {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(224, 242, 254, 0.74)',
    topTo: 'rgba(191, 219, 254, 0.64)',
    extrudeFrom: '#60A5FA',
    extrudeTo: '#1D4ED8',
    glow: 'rgba(37, 99, 235, 0.34)',
    glowStrong: 'rgba(37, 99, 235, 0.54)',
    accent: '#2563EB',
    accentBright: '#60A5FA',
    accentDark: '#1E3A8A',
    soft: '#93C5FD',
    rimTint: 'rgba(37, 99, 235, 0.28)',
  },
  'edit-pdf': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(237, 233, 254, 0.74)',
    topTo: 'rgba(221, 214, 254, 0.64)',
    extrudeFrom: '#A78BFA',
    extrudeTo: '#6D28D9',
    glow: 'rgba(124, 58, 237, 0.34)',
    glowStrong: 'rgba(124, 58, 237, 0.54)',
    accent: '#7C3AED',
    accentBright: '#A78BFA',
    accentDark: '#4C1D95',
    soft: '#DDD6FE',
    rimTint: 'rgba(124, 58, 237, 0.28)',
  },
  'pdf-forms': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(224, 231, 255, 0.74)',
    topTo: 'rgba(221, 214, 254, 0.64)',
    extrudeFrom: '#8B5CF6',
    extrudeTo: '#5B21B6',
    glow: 'rgba(109, 40, 217, 0.34)',
    glowStrong: 'rgba(109, 40, 217, 0.54)',
    accent: '#6D28D9',
    accentBright: '#A78BFA',
    accentDark: '#4C1D95',
    soft: '#C4B5FD',
    rimTint: 'rgba(109, 40, 217, 0.28)',
  },
  'scan-to-pdf': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(254, 243, 199, 0.76)',
    topTo: 'rgba(253, 230, 138, 0.64)',
    extrudeFrom: '#FBBF24',
    extrudeTo: '#B45309',
    glow: 'rgba(217, 119, 6, 0.34)',
    glowStrong: 'rgba(217, 119, 6, 0.54)',
    accent: '#D97706',
    accentBright: '#FBBF24',
    accentDark: '#78350F',
    soft: '#FCD34D',
    rimTint: 'rgba(217, 119, 6, 0.28)',
  },
  'html-to-pdf': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(224, 242, 254, 0.76)',
    topTo: 'rgba(186, 230, 253, 0.64)',
    extrudeFrom: '#38BDF8',
    extrudeTo: '#0369A1',
    glow: 'rgba(2, 132, 199, 0.35)',
    glowStrong: 'rgba(2, 132, 199, 0.55)',
    accent: '#0284C7',
    accentBright: '#38BDF8',
    accentDark: '#0C4A6E',
    soft: '#7DD3FC',
    rimTint: 'rgba(2, 132, 199, 0.28)',
  },
  'repair-pdf': {
    topFrom: 'rgba(255, 255, 255, 0.92)',
    topMid: 'rgba(220, 252, 231, 0.76)',
    topTo: 'rgba(187, 247, 208, 0.64)',
    extrudeFrom: '#4ADE80',
    extrudeTo: '#15803D',
    glow: 'rgba(21, 128, 61, 0.34)',
    glowStrong: 'rgba(21, 128, 61, 0.54)',
    accent: '#15803D',
    accentBright: '#4ADE80',
    accentDark: '#14532D',
    soft: '#86EFAC',
    rimTint: 'rgba(21, 128, 61, 0.28)',
  },
};

function renderGlyph3D(toolId: ToolId, p: Palette3D, uid: string) {
  const sheetGradId = `sheet-${uid}`;
  const orbGradId = `orb-${uid}`;
  const glowFilterId = `glow-${uid}`;
  const shadowFilterId = `shadow-${uid}`;

  const sharedDefs = (
    <defs>
      <linearGradient id={sheetGradId} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
        <stop offset="65%" stopColor="#F8FAFC" stopOpacity="0.92" />
        <stop offset="100%" stopColor="#E2E8F0" stopOpacity="0.88" />
      </linearGradient>
      <radialGradient id={orbGradId} cx="32%" cy="28%" r="72%">
        <stop offset="0%" stopColor={p.accentBright} />
        <stop offset="60%" stopColor={p.accent} />
        <stop offset="100%" stopColor={p.accentDark} />
      </radialGradient>
      <filter id={shadowFilterId} x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="2.5" stdDeviation="1.8" floodColor={p.accentDark} floodOpacity="0.28" />
      </filter>
      <filter id={glowFilterId} x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="1.4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  );

  switch (toolId) {
    case 'merge':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect
            x="6"
            y="8"
            width="16"
            height="21"
            rx="3.2"
            fill={`url(#${sheetGradId})`}
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.2"
            transform="rotate(-9 14 18)"
            filter={`url(#${shadowFilterId})`}
          />
          <rect x="9" y="13" width="9" height="2" rx="1" fill="#CBD5E1" transform="rotate(-9 14 18)" />
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <rect
              x="16"
              y="9.5"
              width="17.5"
              height="22.5"
              rx="3.5"
              fill={`url(#${sheetGradId})`}
              stroke={p.accent}
              strokeWidth="1.3"
              filter={`url(#${shadowFilterId})`}
            />
            <path d="M27.5 9.5L33.5 15.5H27.5V9.5Z" fill={p.soft} />
            <rect x="19.5" y="17.5" width="9.5" height="2.2" rx="1.1" fill={p.accent} />
            <rect x="19.5" y="22" width="7" height="2" rx="1" fill="#CBD5E1" />
          </g>
          <g filter={`url(#${glowFilterId})`}>
            <circle cx="14" cy="28" r="6.8" fill={`url(#${orbGradId})`} stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" />
            <ellipse cx="12.2" cy="24.8" rx="3" ry="1.3" fill="rgba(255,255,255,0.42)" />
            <path
              d="M11.5 28H16.5M14.5 25.5L17 28L14.5 30.5"
              stroke="#FFFFFF"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        </svg>
      );

    case 'split':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <g className="transition-transform duration-300 ease-out group-hover:-translate-x-1">
            <rect
              x="5.5"
              y="9"
              width="12.5"
              height="22"
              rx="2.8"
              fill={`url(#${sheetGradId})`}
              stroke={p.accent}
              strokeWidth="1.25"
              filter={`url(#${shadowFilterId})`}
            />
            <rect x="8.5" y="14" width="6.5" height="2" rx="1" fill="#CBD5E1" />
            <rect x="8.5" y="18.5" width="5" height="2" rx="1" fill="#CBD5E1" />
          </g>
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-1">
            <rect
              x="22"
              y="9"
              width="12.5"
              height="22"
              rx="2.8"
              fill={`url(#${sheetGradId})`}
              stroke={p.accent}
              strokeWidth="1.25"
              filter={`url(#${shadowFilterId})`}
            />
            <rect x="24.5" y="14" width="6.5" height="2" rx="1" fill={p.soft} />
            <rect x="24.5" y="18.5" width="5" height="2" rx="1" fill="#CBD5E1" />
          </g>
          <line
            x1="20"
            y1="5.5"
            x2="20"
            y2="34.5"
            stroke={p.accent}
            strokeWidth="1.6"
            strokeDasharray="2.5 2.5"
          />
          <g filter={`url(#${glowFilterId})`}>
            <circle cx="20" cy="20" r="6" fill={`url(#${orbGradId})`} stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" />
            <path d="M18 18L22 22M22 18L18 22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'compress':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect
            x="9.5"
            y="15.5"
            width="21"
            height="9.5"
            rx="2.8"
            fill={`url(#${sheetGradId})`}
            stroke={p.accent}
            strokeWidth="1.3"
            filter={`url(#${shadowFilterId})`}
          />
          <rect x="13" y="19.2" width="14" height="2.2" rx="1.1" fill={`url(#${orbGradId})`} />
          <g className="transition-transform duration-300 ease-out group-hover:translate-y-0.5" filter={`url(#${glowFilterId})`}>
            <path
              d="M20 5V13M15.5 9.5L20 14L24.5 9.5"
              stroke={`url(#${orbGradId})`}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5" filter={`url(#${glowFilterId})`}>
            <path
              d="M20 35V27M15.5 30.5L20 26L24.5 30.5"
              stroke={p.accentDark}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        </svg>
      );

    case 'sign':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect
            x="7"
            y="8"
            width="22"
            height="25"
            rx="3.2"
            fill={`url(#${sheetGradId})`}
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="1.3"
            filter={`url(#${shadowFilterId})`}
          />
          <rect x="11" y="13" width="12" height="2" rx="1" fill="#CBD5E1" />
          <rect x="11" y="17.5" width="9" height="2" rx="1" fill="#CBD5E1" />
          <path
            d="M10.5 26.5C12.5 23 14.5 29 16.5 25C18 22.5 19.5 28 24 25.5"
            stroke={p.accentDark}
            strokeWidth="1.9"
            strokeLinecap="round"
            fill="none"
          />
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:translate-x-0.5" filter={`url(#${glowFilterId})`}>
            <path
              d="M21 23L31.5 12.5C32.5 11.5 34.2 11.5 35.2 12.5C36.2 13.5 36.2 15.2 35.2 16.2L24.7 26.7L20 27.8L21 23Z"
              fill={`url(#${orbGradId})`}
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="1.1"
            />
          </g>
        </svg>
      );

    case 'organize':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="7" y="8" width="11" height="11" rx="2.6" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="7" y="22" width="11" height="11" rx="2.6" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="21" y="22" width="11" height="11" rx="2.6" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-1" filter={`url(#${glowFilterId})`}>
            <rect
              x="21.5"
              y="7"
              width="12"
              height="12"
              rx="3"
              fill={`url(#${orbGradId})`}
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="0.9"
            />
            <rect x="24.5" y="11.5" width="6" height="1.8" rx="0.9" fill="#FFFFFF" />
            <rect x="24.5" y="14.5" width="4" height="1.5" rx="0.75" fill="rgba(255,255,255,0.75)" />
          </g>
        </svg>
      );

    case 'rotate':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect
            x="10"
            y="10"
            width="18"
            height="22"
            rx="3.2"
            fill={`url(#${sheetGradId})`}
            stroke="rgba(255,255,255,0.95)"
            strokeWidth="1.2"
            transform="rotate(-8 19 21)"
            filter={`url(#${shadowFilterId})`}
          />
          <g className="origin-center transition-transform duration-300 ease-out group-hover:rotate-12" filter={`url(#${glowFilterId})`}>
            <path
              d="M28.5 14A10.5 10.5 0 1 0 30.5 24"
              stroke={`url(#${orbGradId})`}
              strokeWidth="2.8"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M24 14.5L29.5 15.5L30.5 10"
              stroke={p.accent}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        </svg>
      );

    case 'remove-pages':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="8" y="8" width="18" height="23" rx="3" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" />
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-0.5">
            <rect
              x="13"
              y="10"
              width="19"
              height="22"
              rx="3.2"
              fill={`url(#${sheetGradId})`}
              stroke={p.accent}
              strokeWidth="1.25"
              filter={`url(#${shadowFilterId})`}
            />
            <g filter={`url(#${glowFilterId})`}>
              <circle cx="22.5" cy="21" r="6.2" fill={`url(#${orbGradId})`} stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" />
              <path d="M19.5 21H25.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      );

    case 'pdf-to-jpg':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="6" y="7" width="17" height="21" rx="2.8" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="8.5" y="11" width="8" height="3" rx="1" fill="#E5322D" />
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <rect
              x="14"
              y="13"
              width="20"
              height="19"
              rx="3.2"
              fill={`url(#${sheetGradId})`}
              stroke={p.accent}
              strokeWidth="1.3"
              filter={`url(#${shadowFilterId})`}
            />
            <circle cx="20" cy="19" r="2.2" fill={`url(#${orbGradId})`} />
            <path d="M16.5 29L21 23.5L24.5 27L27.5 24L31.5 29H16.5Z" fill={`url(#${orbGradId})`} opacity="0.92" />
          </g>
        </svg>
      );

    case 'jpg-to-pdf':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="6" y="10" width="18" height="17" rx="2.8" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <circle cx="11" cy="15" r="1.9" fill={`url(#${orbGradId})`} />
          <path d="M8.5 24L13 19L16 22L19 19.5L22 24H8.5Z" fill={p.soft} />
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <rect
              x="16"
              y="9"
              width="18"
              height="23"
              rx="3.2"
              fill={`url(#${sheetGradId})`}
              stroke="#E5322D"
              strokeWidth="1.3"
              filter={`url(#${shadowFilterId})`}
            />
            <rect x="19" y="14" width="12" height="5" rx="1.3" fill="#E5322D" />
            <rect x="19" y="22" width="10" height="2" rx="1" fill="#CBD5E1" />
            <rect x="19" y="26" width="7" height="2" rx="1" fill="#CBD5E1" />
          </g>
        </svg>
      );

    case 'pdf-to-markdown':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="7" y="7" width="19" height="24" rx="3.2" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="10.5" y="12" width="10" height="2" rx="1" fill="#CBD5E1" />
          <rect x="10.5" y="16" width="8" height="2" rx="1" fill="#CBD5E1" />
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" filter={`url(#${glowFilterId})`}>
            <rect
              x="14"
              y="16"
              width="20"
              height="16"
              rx="3.2"
              fill={`url(#${orbGradId})`}
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="0.9"
            />
            <text
              x="24"
              y="27"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              .md
            </text>
          </g>
        </svg>
      );

    case 'redact':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect
            x="8"
            y="7"
            width="24"
            height="26"
            rx="3.2"
            fill={`url(#${sheetGradId})`}
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.2"
            filter={`url(#${shadowFilterId})`}
          />
          <rect x="12" y="12" width="14" height="2.2" rx="1" fill="#CBD5E1" />
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 origin-center" filter={`url(#${shadowFilterId})`}>
            <rect
              x="10.5"
              y="17"
              width="19"
              height="6"
              rx="1.6"
              fill="#0F172A"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="0.8"
            />
          </g>
          <rect x="12" y="26.5" width="11" height="2.2" rx="1" fill="#CBD5E1" />
        </svg>
      );

    case 'compare':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <g className="transition-transform duration-300 ease-out group-hover:-translate-x-0.5">
            <rect x="6" y="9" width="13" height="22" rx="2.8" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
            <rect x="8.5" y="14" width="8" height="2" rx="1" fill="#CBD5E1" />
            <rect x="8.5" y="18.5" width="6" height="2" rx="1" fill={p.accent} />
          </g>
          <g className="transition-transform duration-300 ease-out group-hover:translate-x-0.5">
            <rect
              x="21"
              y="9"
              width="13"
              height="22"
              rx="2.8"
              fill={`url(#${sheetGradId})`}
              stroke={p.accent}
              strokeWidth="1.3"
              filter={`url(#${shadowFilterId})`}
            />
            <rect x="23.5" y="14" width="8" height="2" rx="1" fill="#CBD5E1" />
            <rect x="23.5" y="18.5" width="8" height="2" rx="1" fill="#E5322D" />
          </g>
        </svg>
      );

    case 'grayscale':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect
            x="9"
            y="8"
            width="22"
            height="24"
            rx="3.5"
            fill={`url(#${sheetGradId})`}
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.2"
            filter={`url(#${shadowFilterId})`}
          />
          <path d="M20 12.5A7.5 7.5 0 0 0 20 27.5V12.5Z" fill={`url(#${orbGradId})`} />
          <path d="M20 12.5A7.5 7.5 0 0 1 20 27.5V12.5Z" fill="#334155" />
          <circle cx="20" cy="20" r="7.5" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="1.3" />
        </svg>
      );

    case 'watermark':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="8" y="7" width="24" height="26" rx="3.2" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="12" y="12" width="14" height="2" rx="1" fill="#CBD5E1" />
          <rect x="12" y="26" width="11" height="2" rx="1" fill="#CBD5E1" />
          <g className="transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-105 origin-center" filter={`url(#${glowFilterId})`}>
            <rect
              x="7"
              y="16.5"
              width="26"
              height="8.5"
              rx="2.2"
              fill={`url(#${orbGradId})`}
              stroke="rgba(255,255,255,0.7)"
              strokeWidth="0.8"
              transform="rotate(-12 20 20.5)"
            />
            <rect x="12" y="20" width="16" height="1.8" rx="0.9" fill="#FFFFFF" transform="rotate(-12 20 20.5)" />
          </g>
        </svg>
      );

    case 'page-numbers':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="8" y="7" width="21" height="25" rx="3.2" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="11.5" y="12" width="13" height="2" rx="1" fill="#CBD5E1" />
          <rect x="11.5" y="16.5" width="10" height="2" rx="1" fill="#CBD5E1" />
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" filter={`url(#${glowFilterId})`}>
            <rect
              x="18"
              y="20"
              width="15"
              height="13"
              rx="3.2"
              fill={`url(#${orbGradId})`}
              stroke="rgba(255,255,255,0.75)"
              strokeWidth="0.9"
            />
            <text
              x="25.5"
              y="29.5"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="8.5"
              fontWeight="800"
              fontFamily="JetBrains Mono, monospace"
            >
              #1
            </text>
          </g>
        </svg>
      );

    case 'crop':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="11" y="11" width="18" height="18" rx="2.4" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <g className="transition-transform duration-300 ease-out group-hover:scale-105 origin-center" filter={`url(#${glowFilterId})`}>
            <path
              d="M13 6V26H33"
              stroke={`url(#${orbGradId})`}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M7 13H27V33"
              stroke={p.accentDark}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </g>
        </svg>
      );

    case 'metadata':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect
            x="8"
            y="8"
            width="24"
            height="24"
            rx="3.5"
            fill={`url(#${sheetGradId})`}
            stroke="rgba(255,255,255,0.9)"
            strokeWidth="1.2"
            filter={`url(#${shadowFilterId})`}
          />
          <line x1="12.5" y1="15" x2="27.5" y2="15" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <circle
            cx="17"
            cy="15"
            r="2.8"
            fill={`url(#${orbGradId})`}
            className="transition-transform duration-300 ease-out group-hover:translate-x-1"
            filter={`url(#${glowFilterId})`}
          />
          <line x1="12.5" y1="21" x2="27.5" y2="21" stroke="#CBD5E1" strokeWidth="2.2" strokeLinecap="round" />
          <circle
            cx="23.5"
            cy="21"
            r="2.8"
            fill={p.accentDark}
            className="transition-transform duration-300 ease-out group-hover:-translate-x-1"
          />
          <line x1="12.5" y1="27" x2="22" y2="27" stroke={p.soft} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'edit-pdf':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="7" y="7" width="22" height="26" rx="3.2" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="11" y="13" width="12" height="2.4" rx="1" fill="#CBD5E1" />
          <rect x="11" y="18" width="14" height="4" rx="1" fill="#FDE047" />
          <rect x="11" y="25" width="9" height="2.4" rx="1" fill="#CBD5E1" />
          <g className="transition-transform duration-300 ease-out group-hover:-translate-y-1 group-hover:translate-x-0.5" filter={`url(#${glowFilterId})`}>
            <path
              d="M22 22L31 13L34 16L25 25L20.5 26.5L22 22Z"
              fill={`url(#${orbGradId})`}
              stroke="rgba(255,255,255,0.85)"
              strokeWidth="1.1"
            />
          </g>
        </svg>
      );

    case 'pdf-forms':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="7" y="7" width="26" height="26" rx="3.5" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="11" y="12" width="18" height="6" rx="1.8" fill="rgba(245,243,255,0.9)" stroke={p.accent} strokeWidth="1.3" />
          <g filter={`url(#${glowFilterId})`}>
            <rect x="11" y="22" width="6.8" height="6.8" rx="1.6" fill={`url(#${orbGradId})`} stroke="rgba(255,255,255,0.7)" strokeWidth="0.7" />
            <path d="M12.5 25.4L14 26.9L16.6 24" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
          <rect x="20" y="24" width="9" height="2.4" rx="1" fill="#CBD5E1" />
        </svg>
      );

    case 'scan-to-pdf':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="9" y="8" width="22" height="24" rx="3.2" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <rect x="13" y="13" width="14" height="2" rx="1" fill="#CBD5E1" />
          <rect x="13" y="23" width="10" height="2" rx="1" fill="#CBD5E1" />
          <g className="transition-transform duration-300 ease-out group-hover:translate-y-1" filter={`url(#${glowFilterId})`}>
            <line x1="6" y1="19" x2="34" y2="19" stroke="#E5322D" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'html-to-pdf':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="7" y="8" width="26" height="24" rx="3.5" fill={`url(#${sheetGradId})`} stroke={p.accent} strokeWidth="1.35" filter={`url(#${shadowFilterId})`} />
          <g filter={`url(#${glowFilterId})`}>
            <path d="M15 16L11 20L15 24" stroke={`url(#${orbGradId})`} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <path d="M25 16L29 20L25 24" stroke={`url(#${orbGradId})`} strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <line x1="21.5" y1="14.5" x2="18.5" y2="25.5" stroke={p.accentDark} strokeWidth="2.1" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'repair-pdf':
      return (
        <svg viewBox="0 0 40 40" className="h-full w-full overflow-visible" aria-hidden="true">
          {sharedDefs}
          <rect x="8" y="8" width="22" height="24" rx="3.2" fill={`url(#${sheetGradId})`} stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" filter={`url(#${shadowFilterId})`} />
          <path d="M16 15L24 23M24 15L16 23" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
          <g className="transition-transform duration-300 ease-out group-hover:rotate-12 origin-center" filter={`url(#${glowFilterId})`}>
            <circle cx="24" cy="24" r="7.2" fill={`url(#${orbGradId})`} stroke="rgba(255,255,255,0.75)" strokeWidth="0.9" />
            <ellipse cx="22" cy="20.6" rx="3.2" ry="1.3" fill="rgba(255,255,255,0.4)" />
            <path d="M21 24L23 26L27 22" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        </svg>
      );
  }
}

export const ToolIcon3D: React.FC<ToolIcon3DProps> = ({ toolId, size = 'md' }) => {
  const uid = useId().replace(/:/g, '');
  const palette = PALETTES[toolId];
  const dims = size === 'lg' ? 'h-14 w-14' : 'h-12 w-12';
  const glyphWrap = size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';

  return (
    <div
      className={`relative inline-flex ${dims} shrink-0 items-center justify-center select-none`}
      style={{ perspective: '520px' }}
    >
      {/* Ambient radiant under-glow halo */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1.5 rounded-2xl opacity-75 blur-md transition-all duration-300 ease-out group-hover:opacity-100 group-hover:scale-110"
        style={{
          background: `radial-gradient(circle at 50% 62%, ${palette.glowStrong} 0%, ${palette.glow} 42%, transparent 74%)`,
        }}
      />

      {/* 3D Frosted Crystal Plinth Thickness Edge */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 translate-y-[4px] rounded-2xl transition-transform duration-200 ease-out group-hover:translate-y-[6px]"
        style={{
          background: `linear-gradient(180deg, ${palette.extrudeFrom} 0%, ${palette.extrudeTo} 100%)`,
          opacity: 0.42,
          boxShadow: `0 12px 22px -6px ${palette.glowStrong}`,
        }}
      />

      {/* Main 3D Realistic Frosted Glass Crystal Tile */}
      <div
        className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-2xl backdrop-blur-md transition-transform duration-200 ease-out group-hover:-translate-y-1 group-hover:scale-[1.06]"
        style={{
          background: `linear-gradient(145deg, ${palette.topFrom} 0%, ${palette.topMid} 52%, ${palette.topTo} 100%)`,
          border: '1px solid rgba(255, 255, 255, 0.88)',
          boxShadow: `inset 0 1.5px 1px rgba(255,255,255,0.95), inset 0 -2px 4px ${palette.rimTint}, 0 6px 14px -4px ${palette.glow}`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Internal glowing core aura */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-1 rounded-xl opacity-65 transition-opacity duration-200 group-hover:opacity-95"
          style={{
            background: `radial-gradient(circle at 50% 48%, rgba(255,255,255,0.92) 0%, ${palette.glow} 68%, transparent 100%)`,
          }}
        />

        {/* Permanent glass diagonal specular reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-2xl"
          style={{
            background:
              'linear-gradient(128deg, rgba(255,255,255,0.78) 0%, rgba(255,255,255,0.22) 26%, rgba(255,255,255,0) 52%)',
          }}
        />

        {/* Volumetric 3D SVG glyph with initial blur that clears on hover */}
        <div
          className={`relative z-10 ${glyphWrap} blur-[3.5px] group-hover:blur-0 transition-[filter,transform] duration-300 ease-out group-hover:scale-105`}
          style={{ transform: 'translateZ(10px)' }}
        >
          {renderGlyph3D(toolId, palette, uid)}
        </div>
      </div>
    </div>
  );
};
