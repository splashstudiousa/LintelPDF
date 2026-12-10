import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
} from 'lucide-react';
import { PageThumbnail, PdfFileItem, ToolId } from '../types/pdf';
import { formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import {
  inspectPdfFile,
  organizeAndSavePdf,
  renderSplitThumbnails,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface PageSlot {
  id: string;
  pageNumber: number;
  rotation: number;
  deleted: boolean;
}

interface OrganizeRotateWorkspaceProps {
  mode: 'organize' | 'rotate' | 'remove-pages';
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

export const OrganizeRotateWorkspace: React.FC<OrganizeRotateWorkspaceProps> = ({
  mode,
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [thumbnails, setThumbnails] = useState<PageThumbnail[]>([]);
  const [slots, setSlots] = useState<PageSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savingProgress, setSavingProgress] = useState(0);
  const [savingStage, setSavingStage] = useState('Applying page changes...');
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    if (!file) return;
    let cancelled = false;
    renderSplitThumbnails(file.bytes, 48).then((thumbs) => {
      if (!cancelled) setThumbnails(thumbs);
    });
    return () => {
      cancelled = true;
    };
  }, [file]);

  const handleFileSelected = async (rawFiles: File[]) => {
    const first = rawFiles[0];
    if (!first) return;
    setError(null);
    setResultBytes(null);
    setThumbnails([]);
    setIsLoading(true);
    try {
      const inspected = await inspectPdfFile(first);
      setFile(inspected);
      setSlots(
        Array.from({ length: inspected.pageCount }, (_, i) => ({
          id: `page-${i + 1}`,
          pageNumber: i + 1,
          rotation: 0,
          deleted: false,
        }))
      );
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

  const handleLoadSample = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'Board_Briefing_Pack.pdf',
          title: 'Board Briefing Pack',
          pages: 5,
          accentRgb: [0.89, 0.2, 0.18],
        },
      ]);
      await handleFileSelected([sample]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load sample PDF.');
      setIsLoading(false);
    }
  };

  const rotateSlot = (idx: number, delta: number) => {
    setResultBytes(null);
    setSlots((prev) =>
      prev.map((s, i) =>
        i === idx ? { ...s, rotation: (s.rotation + delta + 360) % 360 } : s
      )
    );
  };

  const rotateAll = (delta: number) => {
    setResultBytes(null);
    setSlots((prev) =>
      prev.map((s) => ({ ...s, rotation: (s.rotation + delta + 360) % 360 }))
    );
  };

  const toggleDelete = (idx: number) => {
    setResultBytes(null);
    setSlots((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, deleted: !s.deleted } : s))
    );
  };

  const moveSlot = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= slots.length || fromIdx === toIdx) return;
    setResultBytes(null);
    setSlots((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const activeSlots = slots.filter((s) => !s.deleted);

  const handleSave = async () => {
    if (!file) return;
    if (activeSlots.length === 0) {
      setError('Keep at least one page before saving.');
      return;
    }
    setError(null);
    setIsSaving(true);
    setSavingProgress(20);
    setSavingStage(`Processing ${activeSlots.length} pages...`);
    try {
      await waitMs(180);
      setSavingProgress(65);
      setSavingStage(
        mode === 'rotate'
          ? 'Applying page rotations...'
          : mode === 'remove-pages'
            ? 'Removing unselected pages...'
            : 'Rebuilding organized PDF...'
      );
      const saved = await organizeAndSavePdf(
        file.bytes,
        activeSlots.map((s) => ({ pageNumber: s.pageNumber, rotation: s.rotation }))
      );
      setSavingProgress(100);
      await waitMs(180);
      setResultBytes(saved);
      const suffix =
        mode === 'rotate' ? 'rotated' : mode === 'remove-pages' ? 'trimmed' : 'organized';
      const outName = `${stripPdfExtension(file.name)}_${suffix}.pdf`;
      onProcessedFile?.({ name: outName, bytes: saved, sourceTool: mode });
      triggerBlobDownload(saved, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save updated PDF.');
    } finally {
      setIsSaving(false);
    }
  };

  const copyConfig = {
    organize: {
      title: 'Select a PDF to organize pages',
      subtitle: 'Drag and drop pages to reorder them, rotate orientations, or remove unwanted pages.',
      actionLabel: 'Save Organized PDF',
    },
    rotate: {
      title: 'Select a PDF to rotate pages',
      subtitle: 'Rotate individual pages or every page in 90-degree increments locally in your browser.',
      actionLabel: 'Save Rotated PDF',
    },
    'remove-pages': {
      title: 'Select a PDF to remove pages',
      subtitle: 'Click pages you want to delete from your document and export a clean PDF instantly.',
      actionLabel: 'Save Cleaned PDF',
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
          sampleLabel="Load 5-page sample PDF"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isSaving && (
        <ProcessingOverlay
          title={copyConfig.actionLabel}
          detail={savingStage}
          progress={savingProgress}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
        <div className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900 truncate max-w-md">
                {file.name}
              </h2>
              <p className="text-xs font-mono tabular-nums text-neutral-500 mt-0.5">
                {activeSlots.length} of {slots.length} pages kept · {formatBytes(file.size)}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => rotateAll(-90)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Rotate All Left</span>
              </button>
              <button
                type="button"
                onClick={() => rotateAll(90)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                <span>Rotate All Right</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {slots.map((slot, idx) => {
              const thumb = thumbnails.find((t) => t.pageNumber === slot.pageNumber);
              return (
                <div
                  key={slot.id}
                  draggable={!slot.deleted}
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (dragIndex !== null) moveSlot(dragIndex, idx);
                    setDragIndex(null);
                  }}
                  onDragEnd={() => setDragIndex(null)}
                  className={`rounded-lg border p-2.5 transition-all ${
                    slot.deleted
                      ? 'border-red-200 bg-red-50/40 opacity-55'
                      : 'border-neutral-200 bg-[#FBFBFA] hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-2">
                    <span className="text-xs font-mono tabular-nums text-neutral-500">
                      p.{slot.pageNumber}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {!slot.deleted && (
                        <>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSlot(idx, idx - 1)}
                            className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 disabled:opacity-30 cursor-pointer"
                            aria-label="Move page earlier"
                          >
                            <ArrowLeft className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === slots.length - 1}
                            onClick={() => moveSlot(idx, idx + 1)}
                            className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 disabled:opacity-30 cursor-pointer"
                            aria-label="Move page later"
                          >
                            <ArrowRight className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => rotateSlot(idx, 90)}
                            className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 cursor-pointer"
                            aria-label="Rotate page 90 degrees"
                          >
                            <RotateCw className="h-3 w-3" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleDelete(idx)}
                        className={`rounded p-1 cursor-pointer ${
                          slot.deleted
                            ? 'text-neutral-700 hover:bg-neutral-200'
                            : 'text-neutral-500 hover:bg-red-50 hover:text-[#E5322D]'
                        }`}
                        aria-label={slot.deleted ? 'Restore page' : 'Delete page'}
                      >
                        {slot.deleted ? (
                          <Undo2 className="h-3 w-3" />
                        ) : (
                          <Trash2 className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded border border-neutral-200 bg-white">
                    {thumb?.thumbnailUrl ? (
                      <img
                        src={thumb.thumbnailUrl}
                        alt={`Page ${slot.pageNumber}`}
                        style={{ transform: `rotate(${slot.rotation}deg)` }}
                        className="max-h-full max-w-full object-contain transition-transform duration-150"
                      />
                    ) : (
                      <span className="text-xs font-mono text-neutral-400">
                        Page {slot.pageNumber}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums text-neutral-500">
                    <span>{slot.deleted ? 'Removed' : `Order #${idx + 1}`}</span>
                    {slot.rotation !== 0 && !slot.deleted && <span>{slot.rotation}°</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Page Summary
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Drag thumbnails on the left to reorder, rotate, or mark pages for removal.
            </p>
          </div>

          <div className="space-y-2 border-y border-neutral-100 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-neutral-600">Original pages</span>
              <span className="font-mono tabular-nums font-medium">{slots.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Pages kept</span>
              <span className="font-mono tabular-nums font-medium">{activeSlots.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-600">Pages removed</span>
              <span className="font-mono tabular-nums font-medium">
                {slots.length - activeSlots.length}
              </span>
            </div>
          </div>

          {resultBytes ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neutral-900">PDF updated</p>
                  <p className="text-xs font-mono tabular-nums text-neutral-600">
                    {formatBytes(resultBytes.byteLength)} · {activeSlots.length} pages
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  triggerBlobDownload(resultBytes, `${stripPdfExtension(file.name)}_updated.pdf`)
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
              disabled={isSaving || activeSlots.length === 0}
              onClick={handleSave}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isSaving ? 'Processing...' : copyConfig.actionLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setFile(null);
              setSlots([]);
              setThumbnails([]);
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
