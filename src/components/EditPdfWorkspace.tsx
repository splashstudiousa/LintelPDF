import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Highlighter,
  ImagePlus,
  Loader2,
  Pencil,
  Square,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { PdfEditAnnotation, PdfFileItem, ToolId } from '../types/pdf';
import { createId, formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import {
  applyEditAnnotationsToPdf,
  inspectPdfFile,
  renderSinglePagePreview,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface EditPdfWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
  darkCanvas?: boolean;
}

type EditorToolMode = 'text' | 'highlight' | 'box' | 'draw' | 'image';

const COLOR_SWATCHES = ['#111827', '#E5322D', '#2563EB', '#16A34A', '#FACC15'];

export const EditPdfWorkspace: React.FC<EditPdfWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
  darkCanvas = false,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [toolMode, setToolMode] = useState<EditorToolMode>('text');
  const [colorHex, setColorHex] = useState('#111827');
  const [textDraft, setTextDraft] = useState('Reviewed & Approved');
  const [fontSize, setFontSize] = useState(14);
  const [annotations, setAnnotations] = useState<PdfEditAnnotation[]>([]);

  const [draftBox, setDraftBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [draftPoints, setDraftPoints] = useState<{ x: number; y: number }[] | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (rawFiles: File[]) => {
    const first = rawFiles[0];
    if (!first) return;
    setError(null);
    setResultBytes(null);
    setAnnotations([]);
    setIsLoading(true);
    try {
      const inspected = await inspectPdfFile(first);
      setFile(inspected);
      setPageNumber(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF.');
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
          fileName: 'Project_Review_Sheet.pdf',
          title: 'Design & Contract Review',
          pages: 3,
          accentRgb: [0.49, 0.23, 0.93],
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
    if (!stageRef.current || toolMode === 'image') return;
    const pt = getNormPoint(e);

    if (toolMode === 'text') {
      const trimmed = textDraft.trim();
      if (!trimmed) return;
      setResultBytes(null);
      setAnnotations((prev) => [
        ...prev,
        {
          id: createId(),
          type: 'text',
          pageNumber,
          x: pt.x,
          y: pt.y,
          text: trimmed,
          fontSize,
          colorHex,
        },
      ]);
      return;
    }

    stageRef.current.setPointerCapture(e.pointerId);
    dragStartRef.current = pt;

    if (toolMode === 'draw') {
      setDraftPoints([pt]);
    } else {
      setDraftBox({ x: pt.x, y: pt.y, w: 0, h: 0 });
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current || !stageRef.current) return;
    const pt = getNormPoint(e);
    if (toolMode === 'draw') {
      setDraftPoints((prev) => (prev ? [...prev, pt] : [pt]));
    } else if (toolMode === 'box' || toolMode === 'highlight') {
      const s = dragStartRef.current;
      setDraftBox({
        x: Math.min(s.x, pt.x),
        y: Math.min(s.y, pt.y),
        w: Math.abs(pt.x - s.x),
        h: Math.abs(pt.y - s.y),
      });
    }
  };

  const handlePointerUp = () => {
    if (toolMode === 'draw' && draftPoints && draftPoints.length > 1) {
      setResultBytes(null);
      setAnnotations((prev) => [
        ...prev,
        {
          id: createId(),
          type: 'draw',
          pageNumber,
          points: draftPoints,
          colorHex,
          strokeWidth: 2.2,
        },
      ]);
    } else if ((toolMode === 'box' || toolMode === 'highlight') && draftBox && draftBox.w > 0.015 && draftBox.h > 0.01) {
      setResultBytes(null);
      setAnnotations((prev) => [
        ...prev,
        {
          id: createId(),
          type: toolMode,
          pageNumber,
          x: draftBox.x,
          y: draftBox.y,
          width: draftBox.w,
          height: draftBox.h,
          colorHex: toolMode === 'highlight' && colorHex === '#111827' ? '#FACC15' : colorHex,
        },
      ]);
    }
    dragStartRef.current = null;
    setDraftBox(null);
    setDraftPoints(null);
  };

  const handleAddImageStamp = (fileList: FileList | null) => {
    const imgFile = fileList?.[0];
    if (!imgFile) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setResultBytes(null);
      setAnnotations((prev) => [
        ...prev,
        {
          id: createId(),
          type: 'image',
          pageNumber,
          x: 0.35,
          y: 0.35,
          width: 0.28,
          height: 0.18,
          dataUrl,
        },
      ]);
      setToolMode('text');
    };
    reader.readAsDataURL(imgFile);
  };

  const handleExport = async () => {
    if (!file || annotations.length === 0) return;
    setError(null);
    setIsApplying(true);
    setProgressPct(35);
    try {
      await waitMs(140);
      const out = await applyEditAnnotationsToPdf(file.bytes, annotations);
      setProgressPct(100);
      await waitMs(120);
      const outName = `${stripPdfExtension(file.name)}_edited.pdf`;
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: 'edit-pdf' });
      triggerBlobDownload(out, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save edits.');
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
          multiple={false}
          title="Select a PDF to edit"
          subtitle="Add text notes, highlights, shapes, freehand ink, or images locally in browser RAM."
          buttonLabel="Select PDF file"
          onFilesSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
          sampleLabel="Try with sample PDF"
        />
        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-neutral-600">
            <Loader2 className="h-4 w-4 animate-spin text-[#E5322D]" />
            <span>Loading PDF canvas...</span>
          </div>
        )}
      </div>
    );
  }

  const pageAnns = annotations.filter((a) => a.pageNumber === pageNumber);

  return (
    <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {isApplying && (
        <ProcessingOverlay
          title="Embedding edits into PDF..."
          detail="Writing annotations locally..."
          progress={progressPct}
        />
      )}

      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg"
        className="hidden"
        onChange={(e) => {
          handleAddImageStamp(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Interactive Page Stage */}
      <div className="lg:col-span-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-neutral-600">
            <FileText className="h-4 w-4 text-[#E5322D]" />
            <span className="font-semibold text-neutral-900 truncate max-w-[200px]">{file.name}</span>
            <span className="tabular-nums">· {formatBytes(file.size)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-neutral-200 p-1.5 disabled:opacity-40 cursor-pointer"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-mono tabular-nums text-neutral-700">
              Page {pageNumber} / {file.pageCount}
            </span>
            <button
              type="button"
              disabled={pageNumber >= file.pageCount}
              onClick={() => setPageNumber((p) => Math.min(file.pageCount, p + 1))}
              className="rounded-lg border border-neutral-200 p-1.5 disabled:opacity-40 cursor-pointer"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className={`rounded-xl border p-4 sm:p-6 flex justify-center ${
            darkCanvas ? 'border-neutral-800 bg-[#1B1E22]' : 'border-neutral-200 bg-neutral-100/70'
          }`}
        >
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="relative w-full max-w-[560px] select-none touch-none shadow-md bg-white overflow-hidden cursor-crosshair"
          >
            {previewUrl ? (
              <img src={previewUrl} alt={`PDF page ${pageNumber}`} className="w-full h-auto block pointer-events-none" />
            ) : (
              <div className="aspect-[3/4] flex items-center justify-center text-xs text-neutral-400">
                Rendering page...
              </div>
            )}

            {/* Existing annotations on current page */}
            {pageAnns.map((ann) => {
              if (ann.type === 'text') {
                return (
                  <div
                    key={ann.id}
                    style={{
                      left: `${ann.x * 100}%`,
                      top: `${ann.y * 100}%`,
                      color: ann.colorHex,
                      fontSize: `${Math.max(10, ann.fontSize * 0.9)}px`,
                    }}
                    className="absolute font-semibold pointer-events-none leading-none whitespace-nowrap"
                  >
                    {ann.text}
                  </div>
                );
              }
              if (ann.type === 'box' || ann.type === 'highlight') {
                return (
                  <div
                    key={ann.id}
                    style={{
                      left: `${ann.x * 100}%`,
                      top: `${ann.y * 100}%`,
                      width: `${ann.width * 100}%`,
                      height: `${ann.height * 100}%`,
                      border: ann.type === 'box' ? `2px solid ${ann.colorHex}` : undefined,
                      backgroundColor: ann.type === 'highlight' ? ann.colorHex : undefined,
                      opacity: ann.type === 'highlight' ? 0.34 : 1,
                    }}
                    className="absolute pointer-events-none"
                  />
                );
              }
              if (ann.type === 'image') {
                return (
                  <img
                    key={ann.id}
                    src={ann.dataUrl}
                    alt="Inserted stamp"
                    style={{
                      left: `${ann.x * 100}%`,
                      top: `${ann.y * 100}%`,
                      width: `${ann.width * 100}%`,
                      height: `${ann.height * 100}%`,
                    }}
                    className="absolute object-contain pointer-events-none"
                  />
                );
              }
              return null;
            })}

            {/* Vector overlay for freehand drawings */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full pointer-events-none">
              {pageAnns
                .filter((a): a is Extract<PdfEditAnnotation, { type: 'draw' }> => a.type === 'draw')
                .map((a) => (
                  <polyline
                    key={a.id}
                    fill="none"
                    stroke={a.colorHex}
                    strokeWidth="0.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={a.points.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                  />
                ))}
              {draftPoints && draftPoints.length > 1 && (
                <polyline
                  fill="none"
                  stroke={colorHex}
                  strokeWidth="0.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={draftPoints.map((p) => `${p.x * 100},${p.y * 100}`).join(' ')}
                />
              )}
            </svg>

            {draftBox && (
              <div
                style={{
                  left: `${draftBox.x * 100}%`,
                  top: `${draftBox.y * 100}%`,
                  width: `${draftBox.w * 100}%`,
                  height: `${draftBox.h * 100}%`,
                  border: toolMode === 'box' ? `2px solid ${colorHex}` : undefined,
                  backgroundColor: toolMode === 'highlight' ? '#FACC15' : undefined,
                  opacity: toolMode === 'highlight' ? 0.35 : 1,
                }}
                className="absolute pointer-events-none"
              />
            )}
          </div>
        </div>
      </div>

      {/* Controls Sidebar */}
      <aside className="lg:col-span-4 rounded-xl border border-neutral-200 bg-white p-5 space-y-5">
        <div>
          <h2 className="font-display text-base font-bold text-neutral-900">Edit Tools</h2>
          <p className="mt-1 text-xs text-neutral-500">
            {toolMode === 'text'
              ? 'Click anywhere on the page to place text.'
              : toolMode === 'draw'
                ? 'Click and drag to draw freehand notes.'
                : 'Drag across the page to place a box or highlight.'}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {(
              [
                { id: 'text', label: 'Add Text', icon: Type },
                { id: 'highlight', label: 'Highlight', icon: Highlighter },
                { id: 'box', label: 'Rectangle', icon: Square },
                { id: 'draw', label: 'Freehand', icon: Pencil },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = toolMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setToolMode(item.id)}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-[#FAFAFA] text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="col-span-2 flex items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-[#FAFAFA] px-3 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 cursor-pointer"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#E5322D]" />
              <span>Insert PNG / JPG Stamp</span>
            </button>
          </div>
        </div>

        {toolMode === 'text' && (
          <div className="space-y-3 border-t border-neutral-100 pt-4">
            <label className="block text-xs font-semibold text-neutral-700">
              Text to place
              <input
                type="text"
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
              />
            </label>
            <label className="block text-xs font-semibold text-neutral-700">
              Font size ({fontSize}pt)
              <input
                type="range"
                min={10}
                max={32}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="mt-1 w-full accent-[#E5322D]"
              />
            </label>
          </div>
        )}

        <div className="border-t border-neutral-100 pt-4">
          <p className="text-xs font-semibold text-neutral-700">Ink / Accent Color</p>
          <div className="mt-2 flex items-center gap-2">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch}
                type="button"
                onClick={() => setColorHex(swatch)}
                style={{ backgroundColor: swatch }}
                aria-label={`Color ${swatch}`}
                className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                  colorHex === swatch ? 'border-neutral-900 scale-110' : 'border-neutral-200'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="border-t border-neutral-100 pt-4 flex items-center justify-between text-xs">
          <span className="font-semibold text-neutral-700 tabular-nums">
            Edits added: {annotations.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={annotations.length === 0}
              onClick={() => setAnnotations((p) => p.slice(0, -1))}
              className="inline-flex items-center gap-1 text-neutral-600 hover:text-neutral-900 disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              Undo
            </button>
            <button
              type="button"
              disabled={annotations.length === 0}
              onClick={() => setAnnotations([])}
              className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-600 font-medium">{error}</p>
        )}

        <button
          type="button"
          disabled={annotations.length === 0 || isApplying}
          onClick={handleExport}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-45 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Save Edited PDF</span>
        </button>

        {resultBytes && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
            <span>Saved locally ({formatBytes(resultBytes.byteLength)}).</span>
          </div>
        )}
      </aside>
    </div>
  );
};
