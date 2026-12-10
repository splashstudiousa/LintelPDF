import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  FormInput,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  DetectedFormField,
  PdfFileItem,
  PdfFormFieldDraft,
  ToolId,
} from '../types/pdf';
import { createId, formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import {
  applyPdfFormChanges,
  inspectPdfFile,
  inspectPdfFormFields,
  renderSinglePagePreview,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface PdfFormsWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
  darkCanvas?: boolean;
}

export const PdfFormsWorkspace: React.FC<PdfFormsWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
  darkCanvas = false,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [detectedFields, setDetectedFields] = useState<DetectedFormField[]>([]);
  const [existingValues, setExistingValues] = useState<Record<string, string | boolean>>({});
  const [newFields, setNewFields] = useState<PdfFormFieldDraft[]>([]);
  const [insertKind, setInsertKind] = useState<'text' | 'checkbox'>('text');
  const [newFieldLabel, setNewFieldLabel] = useState('Full_Name');
  const [flattenAfterFill, setFlattenAfterFill] = useState(false);

  const [draftBox, setDraftBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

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
    setNewFields([]);
    setIsLoading(true);
    try {
      const inspected = await inspectPdfFile(first);
      const fields = await inspectPdfFormFields(inspected.bytes);
      const initialMap: Record<string, string | boolean> = {};
      fields.forEach((f) => {
        initialMap[f.name] = f.value;
      });
      setFile(inspected);
      setDetectedFields(fields);
      setExistingValues(initialMap);
      setPageNumber(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to inspect PDF form.');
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
          fileName: 'Vendor_Onboarding_Form.pdf',
          title: 'Vendor Registration Form',
          pages: 2,
          accentRgb: [0.43, 0.16, 0.85],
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
    if (!dragStartRef.current) return;
    const pt = getNormPoint(e);
    const s = dragStartRef.current;
    setDraftBox({
      x: Math.min(s.x, pt.x),
      y: Math.min(s.y, pt.y),
      w: Math.abs(pt.x - s.x),
      h: Math.abs(pt.y - s.y),
    });
  };

  const handlePointerUp = () => {
    if (!dragStartRef.current || !draftBox) {
      dragStartRef.current = null;
      setDraftBox(null);
      return;
    }
    const w = draftBox.w > 0.02 ? draftBox.w : insertKind === 'checkbox' ? 0.04 : 0.28;
    const h = draftBox.h > 0.015 ? draftBox.h : insertKind === 'checkbox' ? 0.03 : 0.045;
    setResultBytes(null);
    setNewFields((prev) => [
      ...prev,
      {
        id: createId(),
        kind: insertKind,
        name: `${newFieldLabel.trim() || insertKind}_${prev.length + 1}`,
        pageNumber,
        x: draftBox.x,
        y: draftBox.y,
        width: w,
        height: h,
        defaultValue: insertKind === 'checkbox' ? false : '',
      },
    ]);
    dragStartRef.current = null;
    setDraftBox(null);
  };

  const handleSaveForm = async () => {
    if (!file) return;
    setError(null);
    setIsApplying(true);
    setProgressPct(40);
    try {
      await waitMs(140);
      const out = await applyPdfFormChanges(file.bytes, existingValues, newFields, flattenAfterFill);
      setProgressPct(100);
      await waitMs(120);
      const outName = `${stripPdfExtension(file.name)}_form.pdf`;
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: 'pdf-forms' });
      triggerBlobDownload(out, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF form.');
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
          title="Select a PDF to fill or build form fields"
          subtitle="Auto-detects existing AcroForm inputs or lets you place new fillable text boxes & checkboxes locally."
          buttonLabel="Select PDF file"
          onFilesSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
          sampleLabel="Try with sample PDF"
        />
        {isLoading && (
          <div className="flex items-center justify-center gap-2 py-4 text-sm text-neutral-600">
            <Loader2 className="h-4 w-4 animate-spin text-[#E5322D]" />
            <span>Inspecting AcroForm fields...</span>
          </div>
        )}
      </div>
    );
  }

  const pageNewFields = newFields.filter((f) => f.pageNumber === pageNumber);

  return (
    <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {isApplying && (
        <ProcessingOverlay
          title="Saving interactive PDF form..."
          detail="Writing AcroForm fields locally..."
          progress={progressPct}
        />
      )}

      {/* Interactive Page Placement Stage */}
      <div className="lg:col-span-7 space-y-4">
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
            className="relative w-full max-w-[540px] select-none touch-none shadow-md bg-white overflow-hidden cursor-crosshair"
          >
            {previewUrl ? (
              <img src={previewUrl} alt={`PDF page ${pageNumber}`} className="w-full h-auto block pointer-events-none" />
            ) : (
              <div className="aspect-[3/4] flex items-center justify-center text-xs text-neutral-400">
                Loading preview...
              </div>
            )}

            {pageNewFields.map((field) => (
              <div
                key={field.id}
                style={{
                  left: `${field.x * 100}%`,
                  top: `${field.y * 100}%`,
                  width: `${field.width * 100}%`,
                  height: `${field.height * 100}%`,
                }}
                className="absolute border-2 border-[#6D28D9] bg-[#EDE9FE]/70 px-1.5 flex items-center text-[10px] font-mono text-[#4C1D95] truncate pointer-events-none"
              >
                {field.kind === 'checkbox' ? '☑' : field.name}
              </div>
            ))}

            {draftBox && (
              <div
                style={{
                  left: `${draftBox.x * 100}%`,
                  top: `${draftBox.y * 100}%`,
                  width: `${draftBox.w * 100}%`,
                  height: `${draftBox.h * 100}%`,
                }}
                className="absolute border-2 border-dashed border-[#E5322D] bg-[#FEE2E2]/40 pointer-events-none"
              />
            )}
          </div>
        </div>
      </div>

      {/* Form Controls & Detected Fields */}
      <aside className="lg:col-span-5 rounded-xl border border-neutral-200 bg-white p-5 space-y-5">
        <div>
          <h2 className="font-display text-base font-bold text-neutral-900">
            Add Fillable Fields
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Click or drag on any PDF page to place new interactive AcroForm inputs.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setInsertKind('text')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                insertKind === 'text'
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 bg-[#FAFAFA] text-neutral-700'
              }`}
            >
              <FormInput className="h-3.5 w-3.5" />
              <span>Text Box</span>
            </button>
            <button
              type="button"
              onClick={() => setInsertKind('checkbox')}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold cursor-pointer ${
                insertKind === 'checkbox'
                  ? 'border-neutral-900 bg-neutral-900 text-white'
                  : 'border-neutral-200 bg-[#FAFAFA] text-neutral-700'
              }`}
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>Checkbox</span>
            </button>
          </div>
          <label className="mt-3 block text-xs font-semibold text-neutral-700">
            New field name prefix
            <input
              type="text"
              value={newFieldLabel}
              onChange={(e) => setNewFieldLabel(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
            />
          </label>
        </div>

        {/* Detected Existing Form Fields */}
        <div className="border-t border-neutral-100 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">
              Existing Form Fields ({detectedFields.length})
            </h3>
          </div>
          {detectedFields.length === 0 ? (
            <p className="text-xs text-neutral-500">
              No pre-existing fillable AcroForm fields found in this PDF—drag on the page to add your own.
            </p>
          ) : (
            <div className="max-h-56 overflow-y-auto space-y-2.5 pr-1">
              {detectedFields.map((field) => (
                <div key={field.name} className="text-xs">
                  {field.kind === 'checkbox' ? (
                    <label className="flex items-center gap-2 font-medium text-neutral-800 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(existingValues[field.name])}
                        onChange={(e) =>
                          setExistingValues((prev) => ({
                            ...prev,
                            [field.name]: e.target.checked,
                          }))
                        }
                        className="rounded border-neutral-300 accent-[#E5322D]"
                      />
                      <span className="truncate">{field.name}</span>
                    </label>
                  ) : field.kind === 'dropdown' && field.options ? (
                    <label className="block font-medium text-neutral-700">
                      {field.name}
                      <select
                        value={String(existingValues[field.name] ?? '')}
                        onChange={(e) =>
                          setExistingValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900"
                      >
                        <option value="">Select...</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <label className="block font-medium text-neutral-700">
                      {field.name}
                      <input
                        type="text"
                        value={String(existingValues[field.name] ?? '')}
                        onChange={(e) =>
                          setExistingValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                        }
                        className="mt-1 w-full rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs text-neutral-900"
                      />
                    </label>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Added Fields Counter */}
        {newFields.length > 0 && (
          <div className="border-t border-neutral-100 pt-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-neutral-700 tabular-nums">
                Added fields: {newFields.length}
              </span>
              <button
                type="button"
                onClick={() => setNewFields([])}
                className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          </div>
        )}

        <label className="flex items-center gap-2 text-xs text-neutral-700 border-t border-neutral-100 pt-4 cursor-pointer">
          <input
            type="checkbox"
            checked={flattenAfterFill}
            onChange={(e) => setFlattenAfterFill(e.target.checked)}
            className="accent-[#E5322D]"
          />
          <span>Flatten fields (lock values permanently on export)</span>
        </label>

        {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

        <button
          type="button"
          disabled={(detectedFields.length === 0 && newFields.length === 0) || isApplying}
          onClick={handleSaveForm}
          className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-45 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          <span>Save PDF Form</span>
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
