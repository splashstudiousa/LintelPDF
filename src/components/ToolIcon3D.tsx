import React, { useId } from 'react';
import { ToolId } from '../types/pdf';

interface ToolIcon3DProps {
  toolId: ToolId;
  size?: 'md' | 'lg';
}

interface IconTheme {
  bgGradient: string;
  shadowColor: string;
  borderColor: string;
  accentColor: string;
  secondaryColor: string;
}

const THEMES: Record<ToolId, IconTheme> = {
  merge: {
    bgGradient: 'from-rose-500 via-red-600 to-rose-700',
    shadowColor: 'rgba(225, 29, 72, 0.35)',
    borderColor: 'rgba(255, 205, 211, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#FECDD3',
  },
  split: {
    bgGradient: 'from-pink-500 via-rose-600 to-pink-700',
    shadowColor: 'rgba(244, 63, 94, 0.35)',
    borderColor: 'rgba(254, 202, 202, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#FDA4AF',
  },
  compress: {
    bgGradient: 'from-emerald-500 via-green-600 to-teal-700',
    shadowColor: 'rgba(16, 185, 129, 0.35)',
    borderColor: 'rgba(167, 243, 208, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#A7F3D0',
  },
  sign: {
    bgGradient: 'from-blue-500 via-indigo-600 to-blue-700',
    shadowColor: 'rgba(37, 99, 235, 0.35)',
    borderColor: 'rgba(191, 219, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#BFDBFE',
  },
  organize: {
    bgGradient: 'from-amber-500 via-orange-600 to-amber-700',
    shadowColor: 'rgba(234, 88, 12, 0.35)',
    borderColor: 'rgba(254, 215, 170, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#FED7AA',
  },
  rotate: {
    bgGradient: 'from-violet-500 via-purple-600 to-indigo-700',
    shadowColor: 'rgba(124, 58, 237, 0.35)',
    borderColor: 'rgba(221, 214, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#DDD6FE',
  },
  'remove-pages': {
    bgGradient: 'from-red-500 via-rose-600 to-red-700',
    shadowColor: 'rgba(220, 38, 38, 0.35)',
    borderColor: 'rgba(254, 202, 202, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#FCA5A5',
  },
  'pdf-to-jpg': {
    bgGradient: 'from-amber-400 via-amber-600 to-orange-700',
    shadowColor: 'rgba(217, 119, 6, 0.35)',
    borderColor: 'rgba(253, 230, 138, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#FDE68A',
  },
  'jpg-to-pdf': {
    bgGradient: 'from-orange-500 via-amber-600 to-yellow-600',
    shadowColor: 'rgba(217, 119, 6, 0.35)',
    borderColor: 'rgba(253, 211, 130, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#FCD34D',
  },
  'pdf-to-markdown': {
    bgGradient: 'from-sky-400 via-blue-600 to-cyan-700',
    shadowColor: 'rgba(2, 132, 199, 0.35)',
    borderColor: 'rgba(186, 230, 253, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#BAE6FD',
  },
  redact: {
    bgGradient: 'from-blue-600 via-slate-800 to-blue-900',
    shadowColor: 'rgba(29, 78, 216, 0.35)',
    borderColor: 'rgba(191, 219, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#93C5FD',
  },
  compare: {
    bgGradient: 'from-blue-500 via-indigo-600 to-blue-800',
    shadowColor: 'rgba(37, 99, 235, 0.35)',
    borderColor: 'rgba(191, 219, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#93C5FD',
  },
  grayscale: {
    bgGradient: 'from-emerald-600 via-slate-700 to-emerald-800',
    shadowColor: 'rgba(21, 128, 61, 0.35)',
    borderColor: 'rgba(187, 247, 208, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#86EFAC',
  },
  watermark: {
    bgGradient: 'from-purple-500 via-violet-600 to-indigo-800',
    shadowColor: 'rgba(124, 58, 237, 0.35)',
    borderColor: 'rgba(221, 214, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#DDD6FE',
  },
  'page-numbers': {
    bgGradient: 'from-fuchsia-500 via-purple-600 to-purple-800',
    shadowColor: 'rgba(147, 51, 234, 0.35)',
    borderColor: 'rgba(233, 213, 255, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#E9D5FF',
  },
  crop: {
    bgGradient: 'from-indigo-500 via-blue-600 to-indigo-800',
    shadowColor: 'rgba(79, 70, 229, 0.35)',
    borderColor: 'rgba(199, 210, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#C7D2FE',
  },
  metadata: {
    bgGradient: 'from-blue-500 via-cyan-600 to-blue-700',
    shadowColor: 'rgba(37, 99, 235, 0.35)',
    borderColor: 'rgba(191, 219, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#BFDBFE',
  },
  'edit-pdf': {
    bgGradient: 'from-violet-500 via-purple-600 to-fuchsia-700',
    shadowColor: 'rgba(124, 58, 237, 0.35)',
    borderColor: 'rgba(221, 214, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#DDD6FE',
  },
  'pdf-forms': {
    bgGradient: 'from-purple-600 via-indigo-700 to-violet-900',
    shadowColor: 'rgba(109, 40, 217, 0.35)',
    borderColor: 'rgba(221, 214, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#C4B5FD',
  },
  'scan-to-pdf': {
    bgGradient: 'from-amber-500 via-orange-600 to-red-700',
    shadowColor: 'rgba(217, 119, 6, 0.35)',
    borderColor: 'rgba(253, 230, 138, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#FDE68A',
  },
  'html-to-pdf': {
    bgGradient: 'from-sky-500 via-blue-600 to-indigo-700',
    shadowColor: 'rgba(2, 132, 199, 0.35)',
    borderColor: 'rgba(186, 230, 253, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#7DD3FC',
  },
  'repair-pdf': {
    bgGradient: 'from-emerald-500 via-teal-600 to-green-700',
    shadowColor: 'rgba(21, 128, 61, 0.35)',
    borderColor: 'rgba(187, 247, 208, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#86EFAC',
  },
  'performa-filler': {
    bgGradient: 'from-purple-600 via-violet-700 to-indigo-900',
    shadowColor: 'rgba(124, 58, 237, 0.35)',
    borderColor: 'rgba(221, 214, 254, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#DDD6FE',
  },
  'admission-file-cover': {
    bgGradient: 'from-sky-500 via-blue-600 to-indigo-800',
    shadowColor: 'rgba(2, 132, 199, 0.35)',
    borderColor: 'rgba(186, 230, 253, 0.4)',
    accentColor: '#FFFFFF',
    secondaryColor: '#BAE6FD',
  },
};

function renderGlyph(toolId: ToolId) {
  switch (toolId) {
    case 'merge':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 14.89V6a2 2 0 0 1 2-2h8.89a2 2 0 0 1 1.41.59l4.11 4.11A2 2 0 0 1 21 10.11V18a2 2 0 0 1-2 2H9.11a2 2 0 0 1-1.41-.59l-4.11-4.11A2 2 0 0 1 3 14.89z" className="opacity-40" />
          <path d="M15 2H6a2 2 0 0 0-2 2v12" />
          <path d="M12 18v4l3-3-3-3z" fill="currentColor" />
          <path d="M8 12h8" />
        </svg>
      );
    case 'split':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="7" height="16" rx="1.5" />
          <rect x="14" y="4" width="7" height="16" rx="1.5" />
          <path d="M10 12h4" strokeDasharray="2 2" strokeWidth="2.5" />
          <circle cx="12" cy="12" r="1.5" fill="currentColor" />
        </svg>
      );
    case 'compress':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 14v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          <path d="M12 4v12" />
          <path d="m8 12 4 4 4-4" />
        </svg>
      );
    case 'sign':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M9 15c2-1 3.5 1 5-1" />
          <path d="M11 18c1.5-.5 2.5.5 3.5-.5" />
        </svg>
      );
    case 'organize':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" fill="currentColor" className="opacity-40" />
        </svg>
      );
    case 'rotate':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.66-5.66" />
        </svg>
      );
    case 'remove-pages':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="9" y1="13" x2="15" y2="13" />
        </svg>
      );
    case 'pdf-to-jpg':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
          <path d="m21 15-5-5L5 21" />
        </svg>
      );
    case 'jpg-to-pdf':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M9 13h6M9 17h4" />
        </svg>
      );
    case 'pdf-to-markdown':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <path d="M7 15h2l1 3 1-3h2" />
          <path d="M17 15v6" />
        </svg>
      );
    case 'redact':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <rect x="7" y="10" width="10" height="4" fill="currentColor" rx="1" />
        </svg>
      );
    case 'compare':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="9" height="16" rx="1.5" />
          <rect x="13" y="4" width="9" height="16" rx="1.5" />
          <path d="M9.5 9h5" />
          <path d="M9.5 15h5" />
        </svg>
      );
    case 'grayscale':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor" />
        </svg>
      );
    case 'watermark':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <path d="M8 12h8" />
          <path d="M8 16h5" />
          <circle cx="12" cy="10" r="3" fill="currentColor" className="opacity-50" />
        </svg>
      );
    case 'page-numbers':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M9 9h2v6" />
          <path d="M13 15h2" />
        </svg>
      );
    case 'crop':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6.13 1L6 16a2 2 0 0 0 2 2h15" />
          <path d="M1 6.13L16 6a2 2 0 0 1 2 2v15" />
        </svg>
      );
    case 'metadata':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      );
    case 'edit-pdf':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
        </svg>
      );
    case 'pdf-forms':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M7 8h10" />
          <path d="M7 12h10" />
          <path d="M7 16h6" />
        </svg>
      );
    case 'scan-to-pdf':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      );
    case 'html-to-pdf':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
      );
    case 'repair-pdf':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case 'performa-filler':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="8" y1="13" x2="16" y2="13" />
          <line x1="8" y1="17" x2="12" y2="17" />
        </svg>
      );
    case 'admission-file-cover':
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <path d="M3 9h18" />
          <path d="M9 21V9" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-6 h-6 text-white drop-shadow-md" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        </svg>
      );
  }
}

export const ToolIcon3D: React.FC<ToolIcon3DProps> = ({ toolId, size = 'md' }) => {
  const theme = THEMES[toolId] || THEMES.merge;
  const dimension = size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';

  return (
    <div className={`relative inline-flex ${dimension} shrink-0 items-center justify-center select-none group cursor-pointer`}>
      {/* Outer Glow Halo on Hover */}
      <div 
        className="absolute -inset-1 rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 ease-out blur-lg"
        style={{ background: theme.shadowColor }}
      />

      {/* Main Tactile Icon Badge */}
      <div
        className={`relative w-full h-full rounded-2xl bg-gradient-to-br ${theme.bgGradient} flex items-center justify-center shadow-xl shadow-black/15 transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-110 group-hover:shadow-2xl`}
        style={{
          border: `1.5px solid ${theme.borderColor}`,
          boxShadow: `inset 0 1px 1px rgba(255, 255, 255, 0.4), inset 0 -2px 4px rgba(0, 0, 0, 0.25), 0 8px 20px -4px ${theme.shadowColor}`,
        }}
      >
        {/* Top Specular Glass Shine */}
        <div 
          className="absolute inset-x-0 top-0 h-1/2 rounded-t-2xl pointer-events-none opacity-40"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.6) 0%, rgba(255,255,255,0) 100%)'
          }}
        />

        {/* Functional Icon Glyph with subtle micro-bounce on hover */}
        <div className="relative z-10 transition-transform duration-300 ease-out group-hover:scale-110">
          {renderGlyph(toolId)}
        </div>
      </div>
    </div>
  );
};
