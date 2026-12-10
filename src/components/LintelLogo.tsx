import React from 'react';

interface LintelLogoProps {
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md';
}

export const LintelLogo: React.FC<LintelLogoProps> = ({
  tone = 'light',
  size = 'md',
}) => {
  const iconSize = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <svg
        viewBox="0 0 32 32"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect width="32" height="32" rx="7" fill="#E5322D" />
        {/* Architectural Lintel Header Beam */}
        <rect x="6" y="6" width="20" height="3.5" rx="1.2" fill="#FFFFFF" />
        {/* Folded PDF Document Sheet */}
        <path
          d="M8.5 11.5H18.5L23.5 16.5V25C23.5 25.5523 23.0523 26 22.5 26H8.5C7.94772 26 7.5 25.5523 7.5 25V12.5C7.5 11.9477 7.94772 11.5 8.5 11.5Z"
          fill="#FFFFFF"
        />
        {/* Dog-ear Fold Cutout */}
        <path d="M18.5 11.5V16.5H23.5L18.5 11.5Z" fill="#FCA5A5" />
        {/* Clean PDF Text Lines */}
        <rect x="10.5" y="18.2" width="10" height="1.8" rx="0.9" fill="#E5322D" />
        <rect x="10.5" y="21.5" width="7" height="1.8" rx="0.9" fill="#18181B" opacity="0.75" />
      </svg>

      <span
        className={`font-display ${textSize} font-extrabold tracking-tight leading-none`}
      >
        <span className={tone === 'dark' ? 'text-white' : 'text-neutral-900'}>
          Lintel
        </span>
        <span className={tone === 'dark' ? 'text-[#FF6B66]' : 'text-[#E5322D]'}>
          PDF
        </span>
      </span>
    </span>
  );
};
