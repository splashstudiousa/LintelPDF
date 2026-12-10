import React from 'react';
import { motion } from 'motion/react';
import { FileText, Loader2 } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import { UI_COPY } from '../i18n/translations';

interface ProcessingOverlayProps {
  title: string;
  detail: string;
  progress?: number | null;
}

export const ProcessingOverlay: React.FC<ProcessingOverlayProps> = ({
  title,
  detail,
  progress,
}) => {
  const locale = useLocale();
  const wsCopy = UI_COPY[locale].workspace;
  const hasDeterminate = typeof progress === 'number' && !Number.isNaN(progress);
  const clamped = hasDeterminate ? Math.max(0, Math.min(100, Math.round(progress))) : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.15 }}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/40 backdrop-blur-[2px] px-4"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md rounded-2xl border border-neutral-200 bg-white p-7 shadow-xl"
      >
        <div className="flex items-center gap-4">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#E5322D]">
            <motion.div
              animate={{ y: [0, -2, 0] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            >
              <FileText className="h-5 w-5" />
            </motion.div>
            <span className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full bg-white border border-neutral-200 shadow-xs">
              <Loader2 className="h-3 w-3 animate-spin text-[#E5322D]" />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="font-display text-base font-bold text-neutral-900 truncate">
              {title}
            </h3>
            <p className="mt-0.5 text-xs text-neutral-600 truncate">{detail}</p>
          </div>

          {hasDeterminate && (
            <span className="font-mono tabular-nums text-sm font-bold text-neutral-900 shrink-0">
              {clamped}%
            </span>
          )}
        </div>

        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-neutral-100">
          {hasDeterminate ? (
            <div
              className="h-full rounded-full bg-[#E5322D] transition-all duration-200 ease-out"
              style={{ width: `${clamped}%` }}
            />
          ) : (
            <div className="h-full w-2/5 rounded-full bg-[#E5322D] animate-progress-scan" />
          )}
        </div>

        <p className="mt-3 text-[11px] text-neutral-500">{wsCopy.processingLocalNote}</p>
      </motion.div>
    </motion.div>
  );
};
