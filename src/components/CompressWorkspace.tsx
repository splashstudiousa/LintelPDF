import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  FileText,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { CompressionLevel, CompressionResult, PdfFileItem, ToolId } from '../types/pdf';
import { formatBytes, triggerBlobDownload, waitMs } from '../utils/format';
import {
  buildZipArchive,
  compressPdfFile,
  inspectPdfFile,
  renderSinglePagePreview,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface CompressWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

const COMPRESSION_OPTIONS: {
  id: CompressionLevel;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'extreme',
    title: 'Extreme Compression',
    subtitle: 'Smallest file size (96 DPI) for strict email and portal limits',
  },
  {
    id: 'recommended',
    title: 'Recommended Compression',
    subtitle: 'Balanced visual clarity and size reduction (144 DPI)',
  },
  {
    id: 'lossless',
    title: 'Lossless Optimization',
    subtitle: 'Keeps selectable vector text crisp while optimizing PDF streams',
  },
];

export const CompressWorkspace: React.FC<CompressWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
}) => {
  const [files, setFiles] = useState<PdfFileItem[]>([]);
  const [level, setLevel] = useState<CompressionLevel>('recommended');
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [results, setResults] = useState<Record<string, CompressionResult>>({});
  const [error, setError] = useState<string | null>(null);

  // Side-by-side quality comparison modal state
  const [inspectModal, setInspectModal] = useState<{
    name: string;
    originalUrl: string;
    compressedUrl: string;
    originalSize: number;
    compressedSize: number;
    savingsPercent: number;
  } | null>(null);
  const [isLoadingInspect, setIsLoadingInspect] = useState(false);

  const addMoreRef = useRef<HTMLInputElement>(null);

  const handleAddFiles = async (rawFiles: File[]) => {
    setError(null);
    setResults({});
    setIsLoadingFiles(true);
    try {
      const inspected: PdfFileItem[] = [];
      for (const file of rawFiles) {
        inspected.push(await inspectPdfFile(file));
      }
      setFiles((prev) => [...prev, ...inspected]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF.');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      handleAddFiles(initialFiles);
      onInitialConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  const handleLoadSample = async () => {
    setIsLoadingFiles(true);
    setError(null);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'Marketing_Deck_2026.pdf',
          title: 'Marketing Campaign Presentation',
          pages: 4,
          accentRgb: [0.89, 0.2, 0.18],
        },
      ]);
      await handleAddFiles([sample]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create sample PDF.');
      setIsLoadingFiles(false);
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setResults((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  };

  const handleCompressAll = async () => {
    if (files.length === 0) return;
    setError(null);
    setIsCompressing(true);
    setProgressPct(5);
    const nextResults: Record<string, CompressionResult> = {};

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setProgressText(`Optimizing ${i + 1} of ${files.length}: ${file.name}`);
        const res = await compressPdfFile(file, level, (pct) => {
          const overall = Math.round(((i + pct / 100) / files.length) * 100);
          setProgressPct(overall);
          setProgressText(`Compressing ${file.name} (${pct}%)`);
        });
        nextResults[file.id] = res;
        onProcessedFile?.({ name: res.fileName, bytes: res.bytes, sourceTool: 'compress' });
      }
      setProgressPct(100);
      await waitMs(220);
      setResults(nextResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to compress PDF.');
    } finally {
      setIsCompressing(false);
      setProgressText(null);
    }
  };

  const openQualityInspector = async (file: PdfFileItem, res: CompressionResult) => {
    setIsLoadingInspect(true);
    try {
      const [origPrev, compPrev] = await Promise.all([
        renderSinglePagePreview(file.bytes, 1, 640),
        renderSinglePagePreview(res.bytes, 1, 640),
      ]);
      setInspectModal({
        name: file.name,
        originalUrl: origPrev.dataUrl,
        compressedUrl: compPrev.dataUrl,
        originalSize: res.originalSize,
        compressedSize: res.compressedSize,
        savingsPercent: res.savingsPercent,
      });
    } finally {
      setIsLoadingInspect(false);
    }
  };

  const resultList = files.map((f) => results[f.id]).filter(Boolean);
  const allCompressed = files.length > 0 && resultList.length === files.length;

  const totalOriginal = files.reduce((sum, f) => sum + f.size, 0);
  const totalCompressed = resultList.reduce((sum, r) => sum + r.compressedSize, 0);
  const totalSavingsPct =
    totalOriginal > 0 && allCompressed
      ? Math.max(0, Math.round(((totalOriginal - totalCompressed) / totalOriginal) * 100))
      : 0;

  const handleDownloadAllZip = async () => {
    if (!allCompressed) return;
    const zipInputs = resultList.map((r) => ({
      name: r.fileName,
      bytes: r.bytes,
    }));
    const zipBytes = await buildZipArchive(zipInputs);
    triggerBlobDownload(zipBytes, 'compressed_pdfs.zip', 'application/zip');
  };

  if (files.length === 0) {
    return (
      <div className="space-y-4">
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        <DropZone
          title="Select PDF files to compress"
          subtitle="Reduce PDF file size directly in your browser while maintaining crisp readability."
          buttonLabel="Select PDF files"
          multiple={true}
          isLoading={isLoadingFiles}
          onFilesSelected={handleAddFiles}
          onLoadSample={handleLoadSample}
          sampleLabel="Load sample PDF"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isCompressing && (
        <ProcessingOverlay
          title="Compressing PDF size"
          detail={progressText || 'Optimizing document streams...'}
          progress={progressPct}
        />
      )}

      {/* Side-by-Side Original vs Compressed Quality Modal */}
      {inspectModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Compression quality comparison"
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-900/60 p-4 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-4xl rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-neutral-100">
              <div>
                <h3 className="font-display text-lg font-bold text-neutral-900">
                  Quality Comparison — {inspectModal.name}
                </h3>
                <p className="text-xs font-mono tabular-nums text-neutral-500 mt-0.5">
                  Page 1 · {formatBytes(inspectModal.originalSize)} →{' '}
                  {formatBytes(inspectModal.compressedSize)} ({inspectModal.savingsPercent}% saved)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectModal(null)}
                className="rounded-lg border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-50 cursor-pointer"
                aria-label="Close comparison"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto">
              <div className="rounded-xl border border-neutral-200 bg-[#F7F7F5] p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-mono text-neutral-600">
                  <span className="font-semibold text-neutral-900">Original</span>
                  <span>{formatBytes(inspectModal.originalSize)}</span>
                </div>
                <img
                  src={inspectModal.originalUrl}
                  alt="Original PDF page 1"
                  className="w-full rounded border border-neutral-200 bg-white"
                />
              </div>

              <div className="rounded-xl border border-neutral-200 bg-[#F7F7F5] p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-mono text-neutral-600">
                  <span className="font-semibold text-[#16A34A]">Compressed Output</span>
                  <span>{formatBytes(inspectModal.compressedSize)}</span>
                </div>
                <img
                  src={inspectModal.compressedUrl}
                  alt="Compressed PDF page 1"
                  className="w-full rounded border border-neutral-200 bg-white"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900">
                Compression Queue
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                {files.length} {files.length === 1 ? 'document' : 'documents'} ·{' '}
                <span className="font-mono tabular-nums">{formatBytes(totalOriginal)}</span> total
              </p>
            </div>

            <div>
              <input
                ref={addMoreRef}
                type="file"
                accept="application/pdf,.pdf"
                multiple
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    handleAddFiles(Array.from(e.target.files));
                    e.target.value = '';
                  }
                }}
              />
              <button
                type="button"
                disabled={isLoadingFiles || isCompressing}
                onClick={() => addMoreRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add PDFs</span>
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-neutral-100">
            {files.map((item) => {
              const res = results[item.id];
              return (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-3.5"
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    <div className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded border border-neutral-200 bg-[#FBFBFA]">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={`Preview of ${item.name}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <FileText className="h-5 w-5 text-neutral-400" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-neutral-900">{item.name}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-neutral-500">
                        <span>{item.pageCount} pages</span>
                        <span aria-hidden="true">·</span>
                        <span>Original: {formatBytes(item.size)}</span>
                        {res && (
                          <>
                            <span aria-hidden="true">→</span>
                            <span className="font-semibold text-neutral-900">
                              {formatBytes(res.compressedSize)}
                            </span>
                            <span className="text-[#16A34A] font-semibold">
                              ({res.savingsPercent}% saved)
                            </span>
                          </>
                        )}
                      </div>
                      {res?.usedFallbackLossless && (
                        <p className="mt-1 text-xs text-neutral-500">
                          Already compact vector PDF — lossless stream optimization kept the smallest size.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {res ? (
                      <>
                        <button
                          type="button"
                          disabled={isLoadingInspect}
                          onClick={() => openQualityInspector(item, res)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 whitespace-nowrap cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Inspect</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerBlobDownload(res.bytes, res.fileName)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 hover:bg-neutral-50 whitespace-nowrap cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download</span>
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        disabled={isCompressing}
                        onClick={() => removeFile(item.id)}
                        className="rounded-lg p-2 text-neutral-400 hover:bg-red-50 hover:text-[#E5322D] disabled:opacity-40 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Compression Level
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Choose how aggressively embedded pages and object streams are optimized.
            </p>
          </div>

          <div className="space-y-2.5" role="radiogroup" aria-label="Compression level">
            {COMPRESSION_OPTIONS.map((opt) => {
              const active = level === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setLevel(opt.id);
                    setResults({});
                  }}
                  className={`w-full rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-neutral-900 bg-neutral-50'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-neutral-900">{opt.title}</span>
                    <span
                      className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                        active ? 'border-[#E5322D]' : 'border-neutral-300'
                      }`}
                    >
                      {active && <span className="h-2 w-2 rounded-full bg-[#E5322D]" />}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600 leading-relaxed">{opt.subtitle}</p>
                </button>
              );
            })}
          </div>

          {allCompressed ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neutral-900">
                    Compression complete ({totalSavingsPct}% saved)
                  </p>
                  <p className="mt-0.5 text-xs font-mono tabular-nums text-neutral-600">
                    {formatBytes(totalOriginal)} → {formatBytes(totalCompressed)}
                  </p>
                </div>
              </div>

              {resultList.length === 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    triggerBlobDownload(resultList[0].bytes, resultList[0].fileName)
                  }
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Compressed PDF</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDownloadAllZip}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
                >
                  <Archive className="h-4 w-4" />
                  <span>Download All (ZIP)</span>
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              disabled={isCompressing || files.length === 0}
              onClick={handleCompressAll}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isCompressing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              <span>
                {isCompressing
                  ? 'Compressing...'
                  : files.length === 1
                    ? 'Compress PDF'
                    : `Compress ${files.length} PDFs`}
              </span>
            </button>
          )}

          <button
            type="button"
            disabled={isCompressing}
            onClick={() => {
              setFiles([]);
              setResults({});
              setError(null);
            }}
            className="w-full text-center text-xs font-medium text-neutral-500 hover:text-neutral-900 py-1 cursor-pointer"
          >
            Clear queue and start over
          </button>
        </aside>
      </div>
    </div>
  );
};
