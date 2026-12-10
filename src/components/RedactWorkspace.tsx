import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  EyeOff,
  Loader2,
  Trash2,
} from 'lucide-react';
import { PdfFileItem, RedactionBox, ToolId } from '../types/pdf';
import { createId, formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import {
  inspectPdfFile,
  redactAndFlattenPdf,
  renderSinglePagePreview,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface RedactWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
  darkCanvas?: boolean;
}

export const RedactWorkspace: React.FC<RedactWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
  darkCanvas = false,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [redactions, setRedactions] = useState<RedactionBox[]>([]);
  const [draftBox, setDraftBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [stageText, setStageText] = useState('Applying redactions...');
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (rawFiles: File[]) => {
    const first = rawFiles[0];
    if (!first) return;
    setError(null);
    setResultBytes(null);
    setRedactions([]);
    setIsLoading(true);
    try {
      const inspected = await inspectPdfFile(first);
      setFile(inspected);
      setPageNumber(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to inspect PDF.');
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
    renderSinglePagePreview(file.bytes, pageNumber, 640).then((res) => {
      if (!cancelled) setPreviewUrl(res.dataUrl);
    });
    return () => {
      cancelled = true;
    };
  }, [file, pageNumber]);

  const handleLoadSample = async () => {
    setIsLoading(true);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'HR_Payroll_Summary.pdf',
          title: 'Confidential Payroll Summary',
          pages: 2,
          accentRgb: [0.11, 0.3, 0.85],
        },
      ]);
      await handleFileSelected([sample]);
    } finally {
      setIsLoading(false);
    }
  };

  const getNormPoint = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current!.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    stageRef.current.setPointerCapture(e.pointerId);
    const pt = getNormPoint(e);
    dragStartRef.current = pt;
    setDraftBox({ x: pt.x, y: pt.y, w: 0, h: 0 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !stageRef.current) return;
    const pt = getNormPoint(e);
    const start = dragStartRef.current;
    setDraftBox({
      x: Math.min(start.x, pt.x),
      y: Math.min(start.y, pt.y),
      w: Math.abs(pt.x - start.x),
      h: Math.abs(pt.y - start.y),
    });
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current || !draftBox) {
      dragStartRef.current = null;
      setDraftBox(null);
      return;
    }
    if (draftBox.w > 0.015 && draftBox.h > 0.01) {
      setResultBytes(null);
      setRedactions((prev) => [
        ...prev,
        {
          id: createId(),
          pageNumber,
          x: draftBox.x,
          y: draftBox.y,
          width: draftBox.w,
          height: draftBox.h,
        },
      ]);
    }
    dragStartRef.current = null;
    setDraftBox(null);
  };

  const handleApplyRedaction = async () => {
    if (!file || redactions.length === 0) return;
    setError(null);
    setIsApplying(true);
    setProgressPct(10);
    setStageText('Flattening pages and burning permanent redactions...');
    try {
      const out = await redactAndFlattenPdf(file.bytes, redactions, (p, total) => {
        setProgressPct(Math.round((p / total) * 100));
        setStageText(`Redacting page ${p} of ${total}...`);
      });
      await waitMs(180);
      const outName = `${stripPdfExtension(file.name)}_redacted.pdf`;
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: 'redact' });
      triggerBlobDownload(out, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to redact PDF.');
    } finally {
      setIsApplying(false);
    }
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
          title="Select a PDF to permanently redact"
          subtitle="Draw blackout boxes over confidential text. Pages are flattened locally so redacted info cannot be copied."
          buttonLabel="Select PDF file"
          multiple={false}
          isLoading={isLoading}
          onFilesSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
          sampleLabel="Load sample confidential PDF"
        />
      </div>
    );
  }

  const pageRedactions = redactions.filter((r) => r.pageNumber === pageNumber);

  return (
    <div className="space-y-5">
      {isApplying && (
        <ProcessingOverlay
          title="Redacting PDF permanently"
          detail={stageText}
          progress={progressPct}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900">{file.name}</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Click and drag across sensitive regions to draw blackout masks
              </p>
            </div>

            {file.pageCount > 1 && (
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
                  Page {pageNumber} of {file.pageCount}
                </span>
                <button
                  type="button"
                  disabled={pageNumber >= file.pageCount}
                  onClick={() => setPageNumber((p) => Math.min(file.pageCount, p + 1))}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-50 disabled:opacity-40 cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>

          <div
            className={`mt-5 flex items-center justify-center rounded-lg border p-6 transition-colors ${
              darkCanvas
                ? 'border-neutral-800 bg-[#181B20]'
                : 'border-neutral-200 bg-[#F7F7F5]'
            }`}
          >
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="relative inline-block cursor-crosshair overflow-hidden rounded border border-neutral-300 bg-white shadow-sm touch-none select-none"
            >
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt={`Page ${pageNumber}`}
                  draggable={false}
                  className="max-h-[540px] w-auto block pointer-events-none"
                />
              )}

              {pageRedactions.map((box) => (
                <div
                  key={box.id}
                  style={{
                    left: `${box.x * 100}%`,
                    top: `${box.y * 100}%`,
                    width: `${box.width * 100}%`,
                    height: `${box.height * 100}%`,
                  }}
                  className="absolute bg-black/95 border border-[#E5322D]"
                />
              ))}

              {draftBox && (
                <div
                  style={{
                    left: `${draftBox.x * 100}%`,
                    top: `${draftBox.y * 100}%`,
                    width: `${draftBox.w * 100}%`,
                    height: `${draftBox.h * 100}%`,
                  }}
                  className="absolute bg-black/60 border border-dashed border-[#E5322D]"
                />
              )}
            </div>
          </div>
        </div>

        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Redaction Queue ({redactions.length})
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Redacted pages are flattened onto image layers so hidden text cannot be searched or copied.
            </p>
          </div>

          {redactions.length > 0 ? (
            <div className="max-h-56 overflow-y-auto divide-y divide-neutral-100 rounded-lg border border-neutral-200">
              {redactions.map((box, idx) => (
                <div
                  key={box.id}
                  className="flex items-center justify-between px-3 py-2 text-xs"
                >
                  <button
                    type="button"
                    onClick={() => setPageNumber(box.pageNumber)}
                    className="font-mono text-neutral-700 hover:text-neutral-900 cursor-pointer"
                  >
                    Mask #{idx + 1} · Page {box.pageNumber}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResultBytes(null);
                      setRedactions((prev) => prev.filter((r) => r.id !== box.id));
                    }}
                    className="p-1 text-neutral-400 hover:text-[#E5322D] cursor-pointer"
                    aria-label="Remove redaction mask"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-neutral-200 bg-[#FBFBFA] p-4 text-xs text-neutral-500">
              No redaction boxes drawn yet. Drag over any text on the page preview.
            </div>
          )}

          {resultBytes ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neutral-900">Redacted PDF ready</p>
                  <p className="text-xs font-mono tabular-nums text-neutral-600">
                    {formatBytes(resultBytes.byteLength)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  triggerBlobDownload(resultBytes, `${stripPdfExtension(file.name)}_redacted.pdf`)
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Redacted PDF</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isApplying || redactions.length === 0}
              onClick={handleApplyRedaction}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isApplying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
              <span>{isApplying ? 'Redacting...' : 'Apply Permanent Redactions'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setFile(null);
              setRedactions([]);
              setResultBytes(null);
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
