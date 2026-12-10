import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
} from 'lucide-react';
import { PdfFileItem, PdfMetadataValues, ToolId } from '../types/pdf';
import { formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import {
  applyCropToPdf,
  applyPageNumbersToPdf,
  applyWatermarkToPdf,
  inspectPdfFile,
  readPdfMetadata,
  renderSinglePagePreview,
  savePdfMetadata,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface EditEnhanceWorkspaceProps {
  mode: 'watermark' | 'page-numbers' | 'crop' | 'metadata';
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
  darkCanvas?: boolean;
}

export const EditEnhanceWorkspace: React.FC<EditEnhanceWorkspaceProps> = ({
  mode,
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
  darkCanvas = false,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [previewPage, setPreviewPage] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoadingPage, setIsLoadingPage] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [applyProgress, setApplyProgress] = useState(0);
  const [applyStage, setApplyStage] = useState('Processing PDF...');
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmOpacity, setWmOpacity] = useState(0.25);
  const [wmFontSize, setWmFontSize] = useState(48);
  const [wmAngle, setWmAngle] = useState(45);
  const [wmColor, setWmColor] = useState('#E5322D');

  const [pnPosition, setPnPosition] = useState<
    'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right'
  >('bottom-center');
  const [pnFormat, setPnFormat] = useState<'number' | 'page-of-total'>('page-of-total');
  const [pnStartFrom, setPnStartFrom] = useState(1);

  const [cropMargins, setCropMargins] = useState({ top: 36, right: 36, bottom: 36, left: 36 });

  const [meta, setMeta] = useState<PdfMetadataValues>({
    title: '',
    author: '',
    subject: '',
    keywords: '',
  });
  const [stripAllMeta, setStripAllMeta] = useState(false);

  const handleFileSelected = async (rawFiles: File[]) => {
    const first = rawFiles[0];
    if (!first) return;
    setError(null);
    setResultBytes(null);
    setIsLoading(true);
    try {
      const inspected = await inspectPdfFile(first);
      setFile(inspected);
      setPreviewPage(1);
      setPreviewUrl(inspected.thumbnailUrl);
      if (mode === 'metadata') {
        const existing = await readPdfMetadata(inspected.bytes);
        setMeta(existing);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load PDF file.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      handleFileSelected(initialFiles);
      onInitialConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    setIsLoadingPage(true);
    renderSinglePagePreview(file.bytes, previewPage, 560)
      .then((res) => {
        if (!cancelled) setPreviewUrl(res.dataUrl);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingPage(false);
      });
    return () => {
      cancelled = true;
    };
  }, [file, previewPage]);

  const handleLoadSample = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'Client_Contract_Draft.pdf',
          title: 'Client Service Agreement',
          pages: 4,
          accentRgb: [0.15, 0.39, 0.92],
        },
      ]);
      await handleFileSelected([sample]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create sample PDF.');
      setIsLoading(false);
    }
  };

  const handleApply = async () => {
    if (!file) return;
    setError(null);
    setIsApplying(true);
    setApplyProgress(25);
    setApplyStage(
      mode === 'watermark'
        ? 'Stamping watermark across pages...'
        : mode === 'page-numbers'
          ? 'Inserting page numbers...'
          : mode === 'crop'
            ? 'Applying page crop margins...'
            : 'Updating document metadata...'
    );
    try {
      await waitMs(180);
      setApplyProgress(70);
      let out: Uint8Array;
      if (mode === 'watermark') {
        out = await applyWatermarkToPdf(file.bytes, {
          text: wmText,
          opacity: wmOpacity,
          fontSize: wmFontSize,
          angle: wmAngle,
          colorHex: wmColor,
        });
      } else if (mode === 'page-numbers') {
        out = await applyPageNumbersToPdf(file.bytes, {
          position: pnPosition,
          format: pnFormat,
          startFrom: pnStartFrom,
          fontSize: 11,
        });
      } else if (mode === 'crop') {
        out = await applyCropToPdf(file.bytes, cropMargins);
      } else {
        out = await savePdfMetadata(file.bytes, meta, stripAllMeta);
      }
      setApplyProgress(100);
      setApplyStage('Finalizing PDF...');
      await waitMs(180);
      const outName = `${stripPdfExtension(file.name)}_${mode}.pdf`;
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: mode });
      triggerBlobDownload(out, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process PDF.');
    } finally {
      setIsApplying(false);
    }
  };

  const copyConfig = {
    watermark: {
      title: 'Select a PDF to add a watermark',
      subtitle: 'Stamp text watermarks across every page with custom opacity, size, and angle.',
      button: 'Add Watermark',
    },
    'page-numbers': {
      title: 'Select a PDF to add page numbers',
      subtitle: 'Insert clean page numbering into headers or footers across your document.',
      button: 'Add Page Numbers',
    },
    crop: {
      title: 'Select a PDF to crop page margins',
      subtitle: 'Trim uniform margins from all pages of your PDF locally in your browser.',
      button: 'Crop PDF Margins',
    },
    metadata: {
      title: 'Select a PDF to edit or scrub metadata',
      subtitle: 'Inspect, update, or strip hidden Title, Author, and Producer metadata for privacy.',
      button: 'Save PDF Metadata',
    },
  }[mode];

  if (!file) {
    return (
      <div className="space-y-4">
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        <DropZone
          title={copyConfig.title}
          subtitle={copyConfig.subtitle}
          buttonLabel="Select PDF file"
          multiple={false}
          isLoading={isLoading}
          onFilesSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
          sampleLabel="Load 4-page sample PDF"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isApplying && (
        <ProcessingOverlay
          title={copyConfig.button}
          detail={applyStage}
          progress={applyProgress}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900">{file.name}</h2>
              <p className="text-xs font-mono tabular-nums text-neutral-500 mt-0.5">
                {file.pageCount} pages · {formatBytes(file.size)}
              </p>
            </div>

            {file.pageCount > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={previewPage <= 1}
                  onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-mono tabular-nums text-neutral-600">
                  Page {previewPage} of {file.pageCount}
                </span>
                <button
                  type="button"
                  disabled={previewPage >= file.pageCount}
                  onClick={() => setPreviewPage((p) => Math.min(file.pageCount, p + 1))}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div
            className={`mt-6 flex items-center justify-center rounded-lg border p-8 min-h-[400px] transition-colors ${
              darkCanvas
                ? 'border-neutral-800 bg-[#181B20]'
                : 'border-neutral-200 bg-[#F7F7F5]'
            }`}
          >
            <div className="relative overflow-hidden rounded border border-neutral-300 bg-white shadow-sm">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={`Preview of page ${previewPage}`}
                  className={`max-h-[380px] w-auto object-contain transition-opacity ${
                    isLoadingPage ? 'opacity-60' : 'opacity-100'
                  }`}
                />
              ) : (
                <div className="flex h-72 w-56 items-center justify-center">
                  <FileText className="h-12 w-12 text-neutral-300" />
                </div>
              )}

              {mode === 'watermark' && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span
                    style={{
                      color: wmColor,
                      opacity: wmOpacity,
                      transform: `rotate(${-wmAngle}deg)`,
                      fontSize: `${Math.max(14, Math.min(36, wmFontSize * 0.45))}px`,
                    }}
                    className="font-display font-extrabold tracking-wider select-none text-center px-2"
                  >
                    {wmText || 'CONFIDENTIAL'}
                  </span>
                </div>
              )}

              {mode === 'page-numbers' && (
                <div
                  className={`pointer-events-none absolute px-3 py-1.5 text-[10px] font-mono text-neutral-700 ${
                    pnPosition.includes('top') ? 'top-1' : 'bottom-1'
                  } ${
                    pnPosition.includes('left')
                      ? 'left-1'
                      : pnPosition.includes('right')
                        ? 'right-1'
                        : 'left-1/2 -translate-x-1/2'
                  }`}
                >
                  {pnFormat === 'page-of-total'
                    ? `Page ${pnStartFrom + previewPage - 1} of ${pnStartFrom + file.pageCount - 1}`
                    : `${pnStartFrom + previewPage - 1}`}
                </div>
              )}

              {mode === 'crop' && (
                <div
                  className="pointer-events-none absolute inset-0 border-[#E5322D]/60 bg-[#E5322D]/10"
                  style={{
                    borderTopWidth: `${Math.min(48, cropMargins.top * 0.4)}px`,
                    borderRightWidth: `${Math.min(48, cropMargins.right * 0.4)}px`,
                    borderBottomWidth: `${Math.min(48, cropMargins.bottom * 0.4)}px`,
                    borderLeftWidth: `${Math.min(48, cropMargins.left * 0.4)}px`,
                  }}
                />
              )}
            </div>
          </div>
        </div>

        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
          <h3 className="font-display text-base font-semibold text-neutral-900">
            Configuration
          </h3>

          {mode === 'watermark' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Watermark text
                </label>
                <input
                  type="text"
                  value={wmText}
                  onChange={(e) => {
                    setWmText(e.target.value);
                    setResultBytes(null);
                  }}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Font size ({wmFontSize}pt)
                  </label>
                  <input
                    type="range"
                    min={18}
                    max={96}
                    value={wmFontSize}
                    onChange={(e) => {
                      setWmFontSize(Number(e.target.value));
                      setResultBytes(null);
                    }}
                    className="w-full accent-[#E5322D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Opacity ({Math.round(wmOpacity * 100)}%)
                  </label>
                  <input
                    type="range"
                    min={0.1}
                    max={0.85}
                    step={0.05}
                    value={wmOpacity}
                    onChange={(e) => {
                      setWmOpacity(Number(e.target.value));
                      setResultBytes(null);
                    }}
                    className="w-full accent-[#E5322D]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Angle ({wmAngle}°)
                  </label>
                  <input
                    type="range"
                    min={-60}
                    max={60}
                    step={15}
                    value={wmAngle}
                    onChange={(e) => {
                      setWmAngle(Number(e.target.value));
                      setResultBytes(null);
                    }}
                    className="w-full accent-[#E5322D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1">
                    Color
                  </label>
                  <div className="flex items-center gap-2 pt-1">
                    {['#E5322D', '#111827', '#2563EB', '#6B7280'].map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => {
                          setWmColor(hex);
                          setResultBytes(null);
                        }}
                        style={{ backgroundColor: hex }}
                        className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                          wmColor === hex ? 'border-neutral-900 scale-110' : 'border-white'
                        }`}
                        aria-label={`Select color ${hex}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {mode === 'page-numbers' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Position
                </label>
                <select
                  value={pnPosition}
                  onChange={(e) => {
                    setPnPosition(e.target.value as typeof pnPosition);
                    setResultBytes(null);
                  }}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
                >
                  <option value="bottom-center">Bottom Center</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="top-center">Top Center</option>
                  <option value="top-right">Top Right</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Format
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPnFormat('page-of-total');
                      setResultBytes(null);
                    }}
                    className={`rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                      pnFormat === 'page-of-total'
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 text-neutral-700'
                    }`}
                  >
                    Page 1 of N
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPnFormat('number');
                      setResultBytes(null);
                    }}
                    className={`rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                      pnFormat === 'number'
                        ? 'border-neutral-900 bg-neutral-900 text-white'
                        : 'border-neutral-200 text-neutral-700'
                    }`}
                  >
                    1, 2, 3...
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1">
                  Starting number
                </label>
                <input
                  type="number"
                  min={1}
                  value={pnStartFrom}
                  onChange={(e) => {
                    setPnStartFrom(Math.max(1, Number(e.target.value) || 1));
                    setResultBytes(null);
                  }}
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm font-mono tabular-nums"
                />
              </div>
            </div>
          )}

          {mode === 'crop' && (
            <div className="space-y-3">
              <p className="text-xs text-neutral-600">
                Trim inset from each edge (in points, 72 pt = 1 inch):
              </p>
              <div className="grid grid-cols-2 gap-3">
                {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
                  <div key={side}>
                    <label className="block text-xs font-medium text-neutral-700 capitalize mb-1">
                      {side} ({cropMargins[side]} pt)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={200}
                      value={cropMargins[side]}
                      onChange={(e) => {
                        const val = Math.max(0, Math.min(200, Number(e.target.value) || 0));
                        setCropMargins((prev) => ({ ...prev, [side]: val }));
                        setResultBytes(null);
                      }}
                      className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-sm font-mono tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'metadata' && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs font-medium text-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={stripAllMeta}
                  onChange={(e) => {
                    setStripAllMeta(e.target.checked);
                    setResultBytes(null);
                  }}
                  className="h-4 w-4 accent-[#E5322D]"
                />
                <span>Strip all hidden metadata for privacy</span>
              </label>

              {!stripAllMeta && (
                <div className="space-y-2.5">
                  {(['title', 'author', 'subject', 'keywords'] as const).map((field) => (
                    <div key={field}>
                      <label className="block text-xs font-medium text-neutral-700 capitalize mb-1">
                        {field}
                      </label>
                      <input
                        type="text"
                        value={meta[field]}
                        onChange={(e) => {
                          setMeta((prev) => ({ ...prev, [field]: e.target.value }));
                          setResultBytes(null);
                        }}
                        className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-900"
                        placeholder={`Document ${field}`}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {resultBytes ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neutral-900">Document ready</p>
                  <p className="text-xs font-mono tabular-nums text-neutral-600">
                    {formatBytes(resultBytes.byteLength)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  triggerBlobDownload(resultBytes, `${stripPdfExtension(file.name)}_${mode}.pdf`)
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download PDF</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isApplying}
              onClick={handleApply}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isApplying && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isApplying ? 'Applying...' : copyConfig.button}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setFile(null);
              setResultBytes(null);
              setPreviewUrl(null);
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
