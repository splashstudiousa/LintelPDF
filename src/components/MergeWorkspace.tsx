import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  GripVertical,
  Loader2,
  Plus,
  RotateCw,
  Trash2,
  Undo2,
} from 'lucide-react';
import { PdfFileItem, ToolId } from '../types/pdf';
import { formatBytes, triggerBlobDownload, waitMs } from '../utils/format';
import { inspectPdfFile, mergePdfs } from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface MergeWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

export const MergeWorkspace: React.FC<MergeWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
}) => {
  const [files, setFiles] = useState<PdfFileItem[]>([]);
  const [lastRemoved, setLastRemoved] = useState<{ item: PdfFileItem; index: number } | null>(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [mergeProgress, setMergeProgress] = useState(0);
  const [mergeStage, setMergeStage] = useState('Preparing documents...');
  const [error, setError] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('merged_document.pdf');
  const [mergedResult, setMergedResult] = useState<{
    bytes: Uint8Array;
    name: string;
    pages: number;
  } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isDraggingExternal, setIsDraggingExternal] = useState(false);
  const addMoreRef = useRef<HTMLInputElement>(null);

  const handleAddFiles = async (rawFiles: File[]) => {
    setError(null);
    setMergedResult(null);
    setIsLoadingFiles(true);
    try {
      const inspected: PdfFileItem[] = [];
      for (const file of rawFiles) {
        const item = await inspectPdfFile(file);
        inspected.push(item);
      }
      setFiles((prev) => [...prev, ...inspected]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF file.');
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

  const handleLoadSamples = async () => {
    setIsLoadingFiles(true);
    setError(null);
    try {
      const sampleFiles = await generateSamplePdfFiles([
        {
          fileName: 'Q4_Financial_Overview.pdf',
          title: 'Q4 Financial Overview',
          pages: 3,
          accentRgb: [0.89, 0.2, 0.18],
        },
        {
          fileName: 'Appendix_Operations_Plan.pdf',
          title: 'Appendix: Operations Plan',
          pages: 2,
          accentRgb: [0.1, 0.35, 0.72],
        },
      ]);
      await handleAddFiles(sampleFiles);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create sample PDFs.');
      setIsLoadingFiles(false);
    }
  };

  const moveItem = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= files.length || fromIdx === toIdx) return;
    setMergedResult(null);
    setFiles((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      copy.splice(toIdx, 0, moved);
      return copy;
    });
  };

  const rotateItem = (id: string) => {
    setMergedResult(null);
    setFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, rotation: (f.rotation + 90) % 360 } : f))
    );
  };

  const removeItem = (id: string) => {
    setMergedResult(null);
    const idx = files.findIndex((f) => f.id === id);
    if (idx !== -1) {
      setLastRemoved({ item: files[idx], index: idx });
    }
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const undoRemove = () => {
    if (!lastRemoved) return;
    setFiles((prev) => {
      const copy = [...prev];
      copy.splice(Math.min(lastRemoved.index, copy.length), 0, lastRemoved.item);
      return copy;
    });
    setLastRemoved(null);
  };

  const sortAlphabetically = () => {
    setMergedResult(null);
    setFiles((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name)));
  };

  const totalPages = files.reduce((acc, f) => acc + f.pageCount, 0);
  const totalSize = files.reduce((acc, f) => acc + f.size, 0);

  const handleMerge = async () => {
    if (files.length < 2) {
      setError('Add at least two PDF files to combine them into a single document.');
      return;
    }
    setError(null);
    setIsMerging(true);
    setMergeProgress(20);
    setMergeStage(`Reading ${files.length} PDF files...`);
    try {
      await waitMs(180);
      setMergeProgress(55);
      setMergeStage(`Combining ${totalPages} pages in order...`);
      const bytes = await mergePdfs(files);
      setMergeProgress(90);
      setMergeStage('Optimizing unified PDF...');
      await waitMs(220);
      setMergeProgress(100);
      const cleanName = outputName.trim()
        ? outputName.trim().endsWith('.pdf')
          ? outputName.trim()
          : `${outputName.trim()}.pdf`
        : 'merged_document.pdf';
      setMergedResult({ bytes, name: cleanName, pages: totalPages });
      onProcessedFile?.({ name: cleanName, bytes, sourceTool: 'merge' });
      triggerBlobDownload(bytes, cleanName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDF files.');
    } finally {
      setIsMerging(false);
    }
  };

  const handleExternalDropOnList = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDraggingExternal(false);
    if (dragIndex !== null) return;
    const dropped = Array.from(e.dataTransfer.files).filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (dropped.length > 0) {
      handleAddFiles(dropped);
    }
  };

  if (files.length === 0) {
    return (
      <div className="space-y-4">
        {lastRemoved && (
          <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-xs text-neutral-700">
            <span>Removed &ldquo;{lastRemoved.item.name}&rdquo;</span>
            <button
              type="button"
              onClick={undoRemove}
              className="inline-flex items-center gap-1 font-semibold text-[#E5322D] hover:underline cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>Undo</span>
            </button>
          </div>
        )}
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        <DropZone
          title="Select PDF files to merge"
          subtitle="Combine multiple PDFs in any order. Drag and drop documents below to arrange them before merging."
          buttonLabel="Select PDF files"
          multiple={true}
          isLoading={isLoadingFiles}
          onFilesSelected={handleAddFiles}
          onLoadSample={handleLoadSamples}
          sampleLabel="Load 2 sample PDFs"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isMerging && (
        <ProcessingOverlay
          title="Merging PDF documents"
          detail={mergeStage}
          progress={mergeProgress}
        />
      )}
      {lastRemoved && (
        <div className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white px-4 py-2.5 text-xs text-neutral-700">
          <span>Removed &ldquo;{lastRemoved.item.name}&rdquo; from sequence</span>
          <button
            type="button"
            onClick={undoRemove}
            className="inline-flex items-center gap-1 font-semibold text-[#E5322D] hover:underline cursor-pointer"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Undo</span>
          </button>
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div
          onDragOver={(e) => {
            if (dragIndex === null) {
              e.preventDefault();
              setIsDraggingExternal(true);
            }
          }}
          onDragLeave={() => setIsDraggingExternal(false)}
          onDrop={handleExternalDropOnList}
          className={`rounded-xl border bg-white p-5 transition-colors ${
            isDraggingExternal ? 'border-[#E5322D] bg-[#E5322D]/[0.02]' : 'border-neutral-200'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100">
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900">
                Document Sequence
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Drag cards to reorder · Rotate or remove individual files
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={sortAlphabetically}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowDownUp className="h-3.5 w-3.5" />
                <span>Sort A–Z</span>
              </button>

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
                disabled={isLoadingFiles}
                onClick={() => addMoreRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{isLoadingFiles ? 'Adding...' : 'Add PDFs'}</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {files.map((item, idx) => (
              <div
                key={item.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragIndex !== null && dragOverIndex !== idx) {
                    setDragOverIndex(idx);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (dragIndex !== null) {
                    moveItem(dragIndex, idx);
                  }
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setDragOverIndex(null);
                }}
                className={`group relative flex flex-col rounded-lg border bg-[#FBFBFA] p-3 transition-all duration-150 ${
                  dragOverIndex === idx && dragIndex !== idx
                    ? 'border-[#E5322D] ring-2 ring-[#E5322D]/15'
                    : dragIndex === idx
                      ? 'opacity-50 border-neutral-300'
                      : 'border-neutral-200 hover:border-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums text-neutral-500">
                    <GripVertical className="h-3.5 w-3.5 cursor-grab text-neutral-400" />
                    <span>{String(idx + 1).padStart(2, '0')}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Move earlier"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, idx - 1)}
                      className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 disabled:opacity-30 cursor-pointer"
                      aria-label={`Move ${item.name} left`}
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Move later"
                      disabled={idx === files.length - 1}
                      onClick={() => moveItem(idx, idx + 1)}
                      className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 disabled:opacity-30 cursor-pointer"
                      aria-label={`Move ${item.name} right`}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Rotate 90°"
                      onClick={() => rotateItem(item.id)}
                      className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 hover:text-neutral-900 cursor-pointer"
                      aria-label={`Rotate ${item.name}`}
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title="Remove file"
                      onClick={() => removeItem(item.id)}
                      className="rounded p-1 text-neutral-500 hover:bg-red-50 hover:text-[#E5322D] cursor-pointer"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex h-44 w-full items-center justify-center overflow-hidden rounded border border-neutral-200 bg-white">
                  {item.thumbnailUrl ? (
                    <img
                      src={item.thumbnailUrl}
                      alt={`First page preview of ${item.name}`}
                      style={{ transform: `rotate(${item.rotation}deg)` }}
                      className="max-h-full max-w-full object-contain transition-transform duration-150"
                    />
                  ) : (
                    <FileText className="h-10 w-10 text-neutral-300" />
                  )}
                </div>

                <div className="mt-3">
                  <p className="truncate text-sm font-medium text-neutral-900" title={item.name}>
                    {item.name}
                  </p>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-mono tabular-nums text-neutral-500">
                    <span>{formatBytes(item.size)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'}
                    </span>
                    {item.rotation !== 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{item.rotation}°</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Merge Settings
            </h3>
            <p className="mt-1 text-xs text-neutral-500">
              Files are combined locally in the sequence shown on the left.
            </p>
          </div>

          <div className="space-y-2.5 border-y border-neutral-100 py-4 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Queued files</span>
              <span className="font-mono tabular-nums font-medium text-neutral-900">
                {files.length}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Total pages</span>
              <span className="font-mono tabular-nums font-medium text-neutral-900">
                {totalPages}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-neutral-600">Combined input size</span>
              <span className="font-mono tabular-nums font-medium text-neutral-900">
                {formatBytes(totalSize)}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="merge-filename" className="block text-xs font-medium text-neutral-700 mb-1.5">
              Output file name
            </label>
            <input
              id="merge-filename"
              type="text"
              value={outputName}
              onChange={(e) => setOutputName(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:border-neutral-900 focus:outline-none"
              placeholder="merged_document.pdf"
            />
          </div>

          {mergedResult ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neutral-900">PDF merged successfully</p>
                  <p className="mt-0.5 text-xs font-mono tabular-nums text-neutral-600">
                    {formatBytes(mergedResult.bytes.byteLength)} · {mergedResult.pages} pages
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => triggerBlobDownload(mergedResult.bytes, mergedResult.name)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Merged PDF</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isMerging || files.length < 2}
              onClick={handleMerge}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isMerging && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isMerging ? 'Merging PDFs...' : `Merge ${files.length} PDFs`}</span>
            </button>
          )}

          {files.length < 2 && (
            <p className="text-xs text-amber-700">
              Add at least one more PDF file to enable merging.
            </p>
          )}

          <button
            type="button"
            onClick={() => {
              setFiles([]);
              setMergedResult(null);
              setError(null);
              setLastRemoved(null);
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
