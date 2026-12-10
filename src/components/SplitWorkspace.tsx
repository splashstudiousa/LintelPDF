import React, { useEffect, useState } from 'react';
import {
  Archive,
  Check,
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  Plus,
  Scissors,
  Trash2,
} from 'lucide-react';
import {
  PageThumbnail,
  PdfFileItem,
  SplitMode,
  SplitOutputFile,
  SplitRangeItem,
  ToolId,
} from '../types/pdf';
import {
  createId,
  formatBytes,
  parsePageSelection,
  stripPdfExtension,
  triggerBlobDownload,
  waitMs,
} from '../utils/format';
import {
  buildZipArchive,
  inspectPdfFile,
  renderSplitThumbnails,
  splitPdfByFixedInterval,
  splitPdfByRanges,
  splitPdfSelectedPages,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface SplitWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

export const SplitWorkspace: React.FC<SplitWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([]);
  const [thumbProgress, setThumbProgress] = useState<{ loaded: number; total: number } | null>(null);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [isSplitting, setIsSplitting] = useState(false);
  const [splitProgress, setSplitProgress] = useState(0);
  const [splitStage, setSplitStage] = useState('Preparing split...');
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<SplitMode>('ranges');
  const [ranges, setRanges] = useState<SplitRangeItem[]>([]);
  const [mergeRangesIntoOne, setMergeRangesIntoOne] = useState(false);
  const [fixedInterval, setFixedInterval] = useState(1);
  const [selectedPages, setSelectedPages] = useState<number[]>([]);
  const [pageInputText, setPageInputText] = useState('');
  const [mergeSelectedIntoOne, setMergeSelectedIntoOne] = useState(false);

  const [outputs, setOutputs] = useState<SplitOutputFile[] | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setThumbProgress({ loaded: 0, total: Math.min(file.pageCount, 36) });

    renderSplitThumbnails(file.bytes, 36, (loaded, total) => {
      if (!cancelled) {
        setThumbProgress({ loaded, total });
      }
    })
      .then((thumbs) => {
        if (!cancelled) {
          setThumbnails(thumbs);
          setThumbProgress(null);
        }
      })
      .catch(() => {
        if (!cancelled) setThumbProgress(null);
      });

    return () => {
      cancelled = true;
    };
  }, [file]);

  const handleFileSelected = async (rawFiles: File[]) => {
    const first = rawFiles[0];
    if (!first) return;
    setError(null);
    setOutputs(null);
    setThumbnails([]);
    setIsLoadingFile(true);
    try {
      const inspected = await inspectPdfFile(first);
      setFile(inspected);
      const mid = Math.max(1, Math.ceil(inspected.pageCount / 2));
      setRanges(
        inspected.pageCount > 1
          ? [
              { id: createId(), from: 1, to: mid },
              { id: createId(), from: mid + 1, to: inspected.pageCount },
            ]
          : [{ id: createId(), from: 1, to: 1 }]
      );
      setFixedInterval(1);
      const allPages = Array.from({ length: inspected.pageCount }, (_, i) => i + 1);
      setSelectedPages(allPages);
      setPageInputText(inspected.pageCount > 1 ? `1-${inspected.pageCount}` : '1');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF file.');
    } finally {
      setIsLoadingFile(false);
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      handleFileSelected(initialFiles);
      onInitialConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  const handleLoadSample = async () => {
    setIsLoadingFile(true);
    setError(null);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'Annual_Product_Handbook.pdf',
          title: 'Annual Product Handbook',
          pages: 6,
          accentRgb: [0.89, 0.2, 0.18],
        },
      ]);
      await handleFileSelected([sample]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create sample PDF.');
      setIsLoadingFile(false);
    }
  };

  const togglePageSelection = (pageNumber: number) => {
    setOutputs(null);
    setSelectedPages((prev) => {
      const next = prev.includes(pageNumber)
        ? prev.filter((p) => p !== pageNumber)
        : [...prev, pageNumber].sort((a, b) => a - b);
      setPageInputText(next.join(', '));
      return next;
    });
  };

  const handlePageInputChange = (val: string) => {
    setPageInputText(val);
    setOutputs(null);
    if (!file) return;
    const parsed = parsePageSelection(val, file.pageCount);
    setSelectedPages(parsed);
  };

  const isPageInRanges = (pageNum: number): boolean => {
    return ranges.some((r) => pageNum >= Math.min(r.from, r.to) && pageNum <= Math.max(r.from, r.to));
  };

  const handleSplit = async () => {
    if (!file) return;
    setError(null);
    setIsSplitting(true);
    setSplitProgress(20);
    setSplitStage('Inspecting page selection...');
    try {
      await waitMs(180);
      setSplitProgress(60);
      setSplitStage(
        mode === 'ranges'
          ? 'Extracting custom page ranges...'
          : mode === 'fixed'
            ? `Splitting every ${fixedInterval} pages...`
            : `Extracting ${selectedPages.length} selected pages...`
      );
      let result: SplitOutputFile[] = [];
      if (mode === 'ranges') {
        result = await splitPdfByRanges(file.bytes, file.name, ranges, mergeRangesIntoOne);
      } else if (mode === 'fixed') {
        result = await splitPdfByFixedInterval(file.bytes, file.name, fixedInterval);
      } else {
        result = await splitPdfSelectedPages(
          file.bytes,
          file.name,
          selectedPages,
          mergeSelectedIntoOne
        );
      }
      setSplitProgress(100);
      setSplitStage('Split files ready!');
      await waitMs(180);
      if (result.length > 0) {
        onProcessedFile?.({ name: result[0].name, bytes: result[0].bytes, sourceTool: 'split' });
      }
      setOutputs(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to split PDF.');
    } finally {
      setIsSplitting(false);
    }
  };

  const handleDownloadAllZip = async () => {
    if (!outputs || !file) return;
    const zipBytes = await buildZipArchive(outputs);
    triggerBlobDownload(zipBytes, `${stripPdfExtension(file.name)}_split.zip`, 'application/zip');
  };

  if (!file) {
    return (
      <div className="space-y-4">
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        <DropZone
          title="Select a PDF file to split"
          subtitle="Extract specific pages, split by custom page ranges, or divide into fixed intervals."
          buttonLabel="Select PDF file"
          multiple={false}
          isLoading={isLoadingFile}
          onFilesSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
          sampleLabel="Load 6-page sample PDF"
        />
      </div>
    );
  }

  const expectedFixedCount = Math.ceil(file.pageCount / Math.max(1, fixedInterval));

  return (
    <div className="space-y-5">
      {isSplitting && (
        <ProcessingOverlay
          title="Splitting PDF document"
          detail={splitStage}
          progress={splitProgress}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        {/* Left: Visual Page Grid or Split Output Results */}
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900 truncate max-w-md">
                {file.name}
              </h2>
              <p className="text-xs font-mono tabular-nums text-neutral-500 mt-0.5">
                {formatBytes(file.size)} · {file.pageCount} {file.pageCount === 1 ? 'page' : 'pages'}
              </p>
            </div>

            {outputs ? (
              <button
                type="button"
                onClick={() => setOutputs(null)}
                className="rounded-lg border border-neutral-200 px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Back to page preview
              </button>
            ) : (
              thumbProgress && (
                <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-neutral-600">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#E5322D]" />
                  <span>
                    Rendering previews {thumbProgress.loaded}/{thumbProgress.total}
                  </span>
                </div>
              )
            )}
          </div>

          {outputs ? (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-[#16A34A] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">
                      Split complete — {outputs.length} {outputs.length === 1 ? 'file' : 'files'} ready
                    </p>
                    <p className="text-xs text-neutral-600 mt-0.5">
                      Download individual PDFs below or save everything in a single ZIP archive.
                    </p>
                  </div>
                </div>
                {outputs.length > 1 && (
                  <button
                    type="button"
                    onClick={handleDownloadAllZip}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C92520] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    <span>Download All (ZIP)</span>
                  </button>
                )}
              </div>

              <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-lg">
                {outputs.map((out) => (
                  <div
                    key={out.id}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-neutral-50/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="h-4 w-4 text-[#E5322D] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-neutral-900 truncate">{out.name}</p>
                        <p className="text-xs font-mono tabular-nums text-neutral-500">
                          {out.pageLabel} · {formatBytes(out.bytes.byteLength)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerBlobDownload(out.bytes, out.name)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {file.pageCount > 36 && (
                <p className="text-xs text-neutral-500">
                  Showing thumbnail previews for the first 36 of {file.pageCount} pages. All {file.pageCount} pages are included in split operations.
                </p>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                {Array.from({ length: Math.min(file.pageCount, 36) }, (_, idx) => {
                  const pageNum = idx + 1;
                  const thumb = thumbnails.find((t) => t.pageNumber === pageNum);
                  const isHighlighted =
                    mode === 'pages'
                      ? selectedPages.includes(pageNum)
                      : mode === 'ranges'
                        ? isPageInRanges(pageNum)
                        : true;

                  return (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => {
                        if (mode === 'pages') {
                          togglePageSelection(pageNum);
                        }
                      }}
                      className={`group relative flex flex-col items-center rounded-lg border p-2 text-left transition-all duration-150 ${
                        mode === 'pages' ? 'cursor-pointer' : 'cursor-default'
                      } ${
                        isHighlighted
                          ? 'border-neutral-900 bg-neutral-50/70'
                          : 'border-neutral-200 bg-white opacity-55 hover:opacity-85'
                      }`}
                    >
                      {mode === 'pages' && (
                        <span
                          className={`absolute top-2.5 right-2.5 z-10 flex h-5 w-5 items-center justify-center rounded border text-xs ${
                            selectedPages.includes(pageNum)
                              ? 'border-[#E5322D] bg-[#E5322D] text-white'
                              : 'border-neutral-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </span>
                      )}

                      <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded border border-neutral-100 bg-white">
                        {thumb?.thumbnailUrl ? (
                          <img
                            src={thumb.thumbnailUrl}
                            alt={`Page ${pageNum}`}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <span className="text-xs font-mono text-neutral-400">Page {pageNum}</span>
                        )}
                      </div>
                      <span className="mt-2 text-xs font-mono tabular-nums text-neutral-700">
                        Page {pageNum}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right: Split Configuration Rail */}
        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Split Mode
            </h3>
            <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1">
              {(
                [
                  { id: 'ranges', label: 'Ranges' },
                  { id: 'fixed', label: 'Intervals' },
                  { id: 'pages', label: 'Extract' },
                ] as { id: SplitMode; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setMode(tab.id);
                    setOutputs(null);
                  }}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    mode === tab.id
                      ? 'bg-white text-neutral-900 shadow-xs'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {mode === 'ranges' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-700">Page ranges</span>
                <button
                  type="button"
                  onClick={() => {
                    setOutputs(null);
                    setRanges((prev) => [
                      ...prev,
                      { id: createId(), from: 1, to: file.pageCount },
                    ]);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#E5322D] hover:text-[#C92520] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add range</span>
                </button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {ranges.map((range, idx) => (
                  <div
                    key={range.id}
                    className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-[#FBFBFA] p-2.5"
                  >
                    <span className="text-xs font-mono tabular-nums text-neutral-400 w-5">
                      {idx + 1}.
                    </span>
                    <div className="flex items-center gap-1.5 flex-1">
                      <input
                        type="number"
                        min={1}
                        max={file.pageCount}
                        value={range.from}
                        aria-label={`Range ${idx + 1} start page`}
                        onChange={(e) => {
                          const val = Math.max(1, Math.min(file.pageCount, Number(e.target.value) || 1));
                          setOutputs(null);
                          setRanges((prev) =>
                            prev.map((r) => (r.id === range.id ? { ...r, from: val } : r))
                          );
                        }}
                        className="w-full rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-mono tabular-nums text-neutral-900"
                      />
                      <span className="text-xs text-neutral-400">to</span>
                      <input
                        type="number"
                        min={1}
                        max={file.pageCount}
                        value={range.to}
                        aria-label={`Range ${idx + 1} end page`}
                        onChange={(e) => {
                          const val = Math.max(1, Math.min(file.pageCount, Number(e.target.value) || 1));
                          setOutputs(null);
                          setRanges((prev) =>
                            prev.map((r) => (r.id === range.id ? { ...r, to: val } : r))
                          );
                        }}
                        className="w-full rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-mono tabular-nums text-neutral-900"
                      />
                    </div>
                    {ranges.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setOutputs(null);
                          setRanges((prev) => prev.filter((r) => r.id !== range.id));
                        }}
                        className="rounded p-1 text-neutral-400 hover:text-[#E5322D] cursor-pointer"
                        aria-label="Delete range"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <label className="flex items-center gap-2 pt-1 text-xs text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mergeRangesIntoOne}
                  onChange={(e) => {
                    setMergeRangesIntoOne(e.target.checked);
                    setOutputs(null);
                  }}
                  className="h-4 w-4 rounded border-neutral-300 accent-[#E5322D]"
                />
                <span>Merge all ranges into one PDF</span>
              </label>
            </div>
          )}

          {mode === 'fixed' && (
            <div className="space-y-3">
              <label htmlFor="fixed-interval" className="block text-xs font-medium text-neutral-700">
                Split every N pages
              </label>
              <input
                id="fixed-interval"
                type="number"
                min={1}
                max={file.pageCount}
                value={fixedInterval}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(file.pageCount, Number(e.target.value) || 1));
                  setFixedInterval(val);
                  setOutputs(null);
                }}
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-neutral-900"
              />
              <p className="text-xs text-neutral-600">
                This will create{' '}
                <span className="font-mono tabular-nums font-semibold text-neutral-900">
                  {expectedFixedCount}
                </span>{' '}
                separate PDF {expectedFixedCount === 1 ? 'file' : 'files'}.
              </p>
            </div>
          )}

          {mode === 'pages' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-700">
                  Pages to extract ({selectedPages.length} selected)
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const all = Array.from({ length: file.pageCount }, (_, i) => i + 1);
                      setSelectedPages(all);
                      setPageInputText(`1-${file.pageCount}`);
                      setOutputs(null);
                    }}
                    className="font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
                  >
                    All
                  </button>
                  <span className="text-neutral-300">|</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPages([]);
                      setPageInputText('');
                      setOutputs(null);
                    }}
                    className="font-medium text-neutral-600 hover:text-neutral-900 cursor-pointer"
                  >
                    None
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={pageInputText}
                onChange={(e) => handlePageInputChange(e.target.value)}
                placeholder="e.g. 1-3, 5, 8"
                className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-mono text-neutral-900 focus:border-neutral-900 focus:outline-none"
              />
              <p className="text-xs text-neutral-500">
                Click thumbnails on the left or type page numbers separated by commas.
              </p>

              <label className="flex items-center gap-2 pt-1 text-xs text-neutral-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mergeSelectedIntoOne}
                  onChange={(e) => {
                    setMergeSelectedIntoOne(e.target.checked);
                    setOutputs(null);
                  }}
                  className="h-4 w-4 rounded border-neutral-300 accent-[#E5322D]"
                />
                <span>Merge extracted pages into one PDF</span>
              </label>
            </div>
          )}

          <button
            type="button"
            disabled={isSplitting || (mode === 'pages' && selectedPages.length === 0)}
            onClick={handleSplit}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
          >
            {isSplitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Scissors className="h-4 w-4" />
            )}
            <span>{isSplitting ? 'Splitting PDF...' : 'Split PDF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFile(null);
              setThumbnails([]);
              setOutputs(null);
              setError(null);
            }}
            className="w-full text-center text-xs font-medium text-neutral-500 hover:text-neutral-900 py-1 cursor-pointer"
          >
            Choose a different PDF
          </button>
        </aside>
      </div>
    </div>
  );
};
