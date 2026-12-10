import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Columns2,
  FileDiff,
  FolderOpen,
  Layers,
} from 'lucide-react';
import { PdfFileItem } from '../types/pdf';
import { formatBytes } from '../utils/format';
import { comparePdfPages, inspectPdfFile } from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { ProcessingOverlay } from './ProcessingOverlay';

interface CompareWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  darkCanvas?: boolean;
}

export const CompareWorkspace: React.FC<CompareWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  darkCanvas = false,
}) => {
  const [docA, setDocA] = useState<PdfFileItem | null>(null);
  const [docB, setDocB] = useState<PdfFileItem | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [viewMode, setViewMode] = useState<'side-by-side' | 'diff'>('side-by-side');

  const [compareData, setCompareData] = useState<{
    imgA: string | null;
    imgB: string | null;
    imgDiff: string | null;
    diffPercent: number;
    maxPages: number;
  } | null>(null);

  const [isComparing, setIsComparing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputARef = useRef<HTMLInputElement>(null);
  const inputBRef = useRef<HTMLInputElement>(null);

  const handleLoadDoc = async (slot: 'A' | 'B', rawFile: File) => {
    setError(null);
    try {
      const inspected = await inspectPdfFile(rawFile);
      if (slot === 'A') setDocA(inspected);
      else setDocB(inspected);
      setPageNumber(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF.');
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      handleLoadDoc('A', initialFiles[0]);
      if (initialFiles[1]) handleLoadDoc('B', initialFiles[1]);
      onInitialConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  const handleLoadSamples = async () => {
    setIsComparing(true);
    setError(null);
    try {
      const [v1, v2] = await generateSamplePdfFiles([
        {
          fileName: 'Agreement_v1_Draft.pdf',
          title: 'Service Agreement v1 (Original)',
          pages: 2,
          accentRgb: [0.15, 0.39, 0.92],
        },
        {
          fileName: 'Agreement_v2_Revised.pdf',
          title: 'Service Agreement v2 (Revised)',
          pages: 2,
          accentRgb: [0.89, 0.2, 0.18],
        },
      ]);
      const [inspA, inspB] = await Promise.all([inspectPdfFile(v1), inspectPdfFile(v2)]);
      setDocA(inspA);
      setDocB(inspB);
      setPageNumber(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create sample versions.');
    } finally {
      setIsComparing(false);
    }
  };

  useEffect(() => {
    if (!docA || !docB) return;
    let cancelled = false;
    setIsComparing(true);
    comparePdfPages(docA.bytes, docB.bytes, pageNumber, 540)
      .then((res) => {
        if (!cancelled) {
          setCompareData({
            imgA: res.imgA,
            imgB: res.imgB,
            imgDiff: res.imgDiff,
            diffPercent: res.diffPercent,
            maxPages: Math.max(res.totalPagesA, res.totalPagesB),
          });
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Comparison failed.');
      })
      .finally(() => {
        if (!cancelled) setIsComparing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [docA, docB, pageNumber]);

  return (
    <div className="space-y-5">
      {isComparing && (
        <ProcessingOverlay
          title="Comparing PDF pages"
          detail={`Analyzing visual differences on page ${pageNumber}...`}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <input
        ref={inputARef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleLoadDoc('A', e.target.files[0]);
          e.target.value = '';
        }}
      />
      <input
        ref={inputBRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          if (e.target.files?.[0]) handleLoadDoc('B', e.target.files[0]);
          e.target.value = '';
        }}
      />

      {/* File Selection Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: 'Original PDF (A)', doc: docA, ref: inputARef },
          { label: 'Revised PDF (B)', doc: docB, ref: inputBRef },
        ].map((slot) => (
          <div
            key={slot.label}
            className="flex items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-4"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-neutral-500">{slot.label}</p>
              {slot.doc ? (
                <>
                  <p className="mt-0.5 truncate text-sm font-semibold text-neutral-900">
                    {slot.doc.name}
                  </p>
                  <p className="text-xs font-mono tabular-nums text-neutral-500">
                    {slot.doc.pageCount} pages · {formatBytes(slot.doc.size)}
                  </p>
                </>
              ) : (
                <p className="mt-0.5 text-sm text-neutral-500">No PDF selected</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => slot.ref.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>{slot.doc ? 'Replace' : 'Select PDF'}</span>
            </button>
          </div>
        ))}
      </div>

      {(!docA || !docB) && (
        <div className="rounded-xl border border-dashed border-neutral-300 bg-white px-6 py-12 text-center paper-grid-bg">
          <FileDiff className="mx-auto h-8 w-8 text-[#2563EB]" />
          <h2 className="mt-3 font-display text-lg font-bold text-neutral-900">
            Select two PDFs above to compare page by page
          </h2>
          <p className="mt-1.5 text-sm text-neutral-600 max-w-md mx-auto">
            View revisions side by side or switch to Visual Diff mode to highlight changed pixels locally.
          </p>
          <button
            type="button"
            onClick={handleLoadSamples}
            className="mt-5 rounded-lg bg-[#E5322D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] cursor-pointer"
          >
            Load 2 sample contract versions
          </button>
        </div>
      )}

      {docA && docB && compareData && (
        <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100">
            <div className="flex items-center gap-3">
              <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('side-by-side')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    viewMode === 'side-by-side'
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-600'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  <span>Side by Side</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('diff')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    viewMode === 'diff'
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-600'
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>Visual Diff Overlay</span>
                </button>
              </div>

              <span className="text-xs font-mono tabular-nums text-neutral-600">
                Page pixel change:{' '}
                <strong className={compareData.diffPercent > 0 ? 'text-[#E5322D]' : 'text-[#16A34A]'}>
                  {compareData.diffPercent}%
                </strong>
              </span>
            </div>

            {compareData.maxPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={pageNumber <= 1}
                  onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-mono tabular-nums text-neutral-600">
                  Page {pageNumber} of {compareData.maxPages}
                </span>
                <button
                  type="button"
                  disabled={pageNumber >= compareData.maxPages}
                  onClick={() => setPageNumber((p) => Math.min(compareData.maxPages, p + 1))}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div
            className={`rounded-lg border p-4 transition-colors ${
              darkCanvas ? 'border-neutral-800 bg-[#181B20]' : 'border-neutral-200 bg-[#F7F7F5]'
            }`}
          >
            {viewMode === 'side-by-side' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className={`text-xs font-mono ${darkCanvas ? 'text-neutral-300' : 'text-neutral-600'}`}>
                    A: {docA.name}
                  </p>
                  {compareData.imgA ? (
                    <img
                      src={compareData.imgA}
                      alt="Document A page"
                      className="w-full rounded border border-neutral-300 bg-white"
                    />
                  ) : (
                    <div className="rounded border border-neutral-200 bg-white p-8 text-center text-xs text-neutral-500">
                      Page {pageNumber} does not exist in Document A.
                    </div>
                  )}
                </div>
                <div className="space-y-2">
                  <p className={`text-xs font-mono ${darkCanvas ? 'text-neutral-300' : 'text-neutral-600'}`}>
                    B: {docB.name}
                  </p>
                  {compareData.imgB ? (
                    <img
                      src={compareData.imgB}
                      alt="Document B page"
                      className="w-full rounded border border-neutral-300 bg-white"
                    />
                  ) : (
                    <div className="rounded border border-neutral-200 bg-white p-8 text-center text-xs text-neutral-500">
                      Page {pageNumber} does not exist in Document B.
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="mx-auto max-w-2xl space-y-2">
                <p className={`text-xs ${darkCanvas ? 'text-neutral-300' : 'text-neutral-600'}`}>
                  Changed areas between A and B are highlighted in red:
                </p>
                {compareData.imgDiff ? (
                  <img
                    src={compareData.imgDiff}
                    alt="Visual diff overlay"
                    className="w-full rounded border border-neutral-300 bg-white"
                  />
                ) : (
                  <div className="rounded border border-neutral-200 bg-white p-8 text-center text-xs text-neutral-500">
                    Both documents must contain page {pageNumber} to compute visual diff.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
