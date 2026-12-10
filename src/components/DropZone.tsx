import React, { useRef, useState } from 'react';
import { FileUp, FolderOpen, Loader2, ShieldCheck } from 'lucide-react';
import { useLocale } from '../i18n/LocaleContext';
import { UI_COPY } from '../i18n/translations';

interface DropZoneProps {
  title: string;
  subtitle: string;
  buttonLabel: string;
  multiple?: boolean;
  isLoading?: boolean;
  onFilesSelected: (files: File[]) => void;
  onLoadSample?: () => void;
  sampleLabel?: string;
}

export const DropZone: React.FC<DropZoneProps> = ({
  title,
  subtitle,
  buttonLabel,
  multiple = true,
  isLoading = false,
  onFilesSelected,
  onLoadSample,
  sampleLabel = 'Load sample PDF',
}) => {
  const locale = useLocale();
  const wsCopy = UI_COPY[locale].workspace;
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const pdfs = Array.from(fileList).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length > 0) {
      onFilesSelected(multiple ? pdfs : [pdfs[0]]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative overflow-hidden rounded-xl border-2 border-dashed transition-colors duration-150 paper-grid-bg ${
        isDragging
          ? 'border-[#E5322D] bg-[#E5322D]/[0.04]'
          : 'border-neutral-300 bg-white hover:border-neutral-400'
      }`}
    >
      {isLoading && (
        <div className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-neutral-100">
          <div className="h-full w-2/5 bg-[#E5322D] animate-progress-scan" />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="flex flex-col items-center justify-center px-6 py-14 sm:py-20 text-center">
        <div
          className={`mb-5 flex h-14 w-14 items-center justify-center rounded-xl border transition-transform duration-150 ${
            isDragging
              ? 'scale-105 border-[#E5322D]/30 bg-[#E5322D]/10 text-[#E5322D]'
              : 'border-neutral-200 bg-[#F7F7F5] text-neutral-800'
          }`}
        >
          {isLoading ? (
            <Loader2 className="h-6 w-6 animate-spin text-[#E5322D]" />
          ) : (
            <FileUp className="h-6 w-6" />
          )}
        </div>

        <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-neutral-900 max-w-lg text-balance">
          {isLoading ? wsCopy.processingLocalNote : title}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-neutral-600 max-w-md">{subtitle}</p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            disabled={isLoading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#C92520] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E5322D] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FolderOpen className="h-4 w-4" />
            )}
            <span>{buttonLabel}</span>
          </button>

          {onLoadSample && (
            <button
              type="button"
              disabled={isLoading}
              onClick={onLoadSample}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-700 transition-colors duration-150 hover:bg-neutral-50 hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sampleLabel}
            </button>
          )}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#16A34A]" />
            <span>{wsCopy.dropPrivacy}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{wsCopy.noUploads}</span>
          <span aria-hidden="true">·</span>
          <span>{wsCopy.dragAnywhere}</span>
        </div>
      </div>
    </div>
  );
};
