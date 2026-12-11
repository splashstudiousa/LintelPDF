import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { ToolId } from '../types/pdf';
import { ToolIcon3D } from './ToolIcon3D';

interface ToolCard3DProps {
  toolId: ToolId;
  label: string;
  description: string;
  onClick: () => void;
}

const ACCENT_SPOTLIGHTS: Record<ToolId, string> = {
  merge: 'rgba(229, 50, 45, 0.10)',
  split: 'rgba(229, 50, 45, 0.10)',
  compress: 'rgba(22, 163, 74, 0.10)',
  sign: 'rgba(37, 99, 235, 0.10)',
  organize: 'rgba(234, 88, 12, 0.10)',
  rotate: 'rgba(124, 58, 237, 0.10)',
  'remove-pages': 'rgba(220, 38, 38, 0.10)',
  'pdf-to-jpg': 'rgba(217, 119, 6, 0.11)',
  'jpg-to-pdf': 'rgba(217, 119, 6, 0.11)',
  'pdf-to-markdown': 'rgba(2, 132, 199, 0.10)',
  redact: 'rgba(29, 78, 216, 0.10)',
  compare: 'rgba(37, 99, 235, 0.10)',
  grayscale: 'rgba(21, 128, 61, 0.10)',
  watermark: 'rgba(124, 58, 237, 0.10)',
  'page-numbers': 'rgba(124, 58, 237, 0.10)',
  crop: 'rgba(79, 70, 229, 0.10)',
  metadata: 'rgba(37, 99, 235, 0.10)',
  'edit-pdf': 'rgba(124, 58, 237, 0.10)',
  'pdf-forms': 'rgba(109, 40, 217, 0.10)',
  'scan-to-pdf': 'rgba(217, 119, 6, 0.10)',
  'html-to-pdf': 'rgba(2, 132, 199, 0.10)',
  'repair-pdf': 'rgba(21, 128, 61, 0.10)',
  'performa-filler': 'rgba(124, 58, 237, 0.10)',
  'admission-file-cover': 'rgba(2, 132, 199, 0.10)',
};

export const ToolCard3D: React.FC<ToolCard3DProps> = ({
  toolId,
  label,
  description,
  onClick,
}) => {
  const cardRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const [spotPos, setSpotPos] = useState({ x: 50, y: 20, active: false });

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);

  const rotateX = useSpring(rawRotateX, { stiffness: 320, damping: 24, mass: 0.6 });
  const rotateY = useSpring(rawRotateY, { stiffness: 320, damping: 24, mass: 0.6 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    // Subtle tactile tilt bounded to ±5.5 deg
    rawRotateY.set((px - 0.5) * 11);
    rawRotateX.set((0.5 - py) * 11);
    setSpotPos({ x: px * 100, y: py * 100, active: true });
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setSpotPos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.button
        ref={cardRef}
        type="button"
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        whileHover={prefersReduced ? undefined : { y: -4 }}
        whileTap={prefersReduced ? undefined : { scale: 0.99 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        style={{
          rotateX: prefersReduced ? 0 : rotateX,
          rotateY: prefersReduced ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="group relative flex h-full w-full flex-col items-start overflow-hidden rounded-2xl border border-neutral-200/90 bg-white p-6 text-start transition-[border-color,box-shadow] duration-200 hover:border-neutral-300 hover:shadow-[0_20px_38px_-14px_rgba(17,24,39,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5322D] cursor-pointer"
      >
        {/* Dynamic cursor specular glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: spotPos.active ? 1 : 0,
            background: `radial-gradient(260px circle at ${spotPos.x}% ${spotPos.y}%, ${ACCENT_SPOTLIGHTS[toolId]}, transparent 70%)`,
          }}
        />

        {/* Crisp top highlight edge on hover */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-neutral-400/35 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        <div className="relative z-10 flex w-full items-start justify-between">
          <ToolIcon3D toolId={toolId} size="md" />
          <ArrowUpRight
            className="h-4 w-4 text-neutral-300 opacity-0 -translate-x-1 translate-y-1 transition-all duration-200 ease-out group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-[#E5322D] rtl:-scale-x-100"
            aria-hidden="true"
          />
        </div>

        <h2 className="relative z-10 mt-5 font-display text-lg font-bold text-neutral-900 transition-colors duration-150 group-hover:text-[#E5322D]">
          {label}
        </h2>
        <p className="relative z-10 mt-1.5 text-sm text-neutral-600 leading-relaxed">
          {description}
        </p>
      </motion.button>
    </div>
  );
};
