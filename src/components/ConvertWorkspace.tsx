import React, { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Image as ImageIcon,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import { ImageOutputFile, PdfFileItem, ToolId } from '../types/pdf';
import { createId, formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import {
  buildZipArchive,
  convertImagesToPdf,
  convertPdfToImages,
  inspectPdfFile,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface ConvertWorkspaceProps {
  mode: 'pdf-to-jpg' | 'jpg-to-pdf';
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
}

export const ConvertWorkspace: React.FC<ConvertWorkspaceProps> = ({
  mode,
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
}) => {
  // PDF to JPG state
  const [pdfFile, setPdfFile] = useState<PdfFileItem | null>(null);
  const [dpiScale, setDpiScale] = useState<number>(2.0);
  const [imageOutputs, setImageOutputs] = useState<ImageOutputFile[] | null>(null);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);

  // JPG to PDF state
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [margin, setMargin] = useState<number>(24);
  const [outputPdfBytes, setOutputPdfBytes] = useState<Uint8Array | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [convertProgress, setConvertProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const imgInputRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<QueuedImage[]>([]);
  imagesRef.current = images;

  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, []);

  // --- PDF to JPG handlers ---
  const handlePdfSelected = async (rawFiles: File[]) => {
    const first = rawFiles[0];
    if (!first) return;
    setError(null);
    setImageOutputs(null);
    setIsLoading(true);
    try {
      const inspected = await inspectPdfFile(first);
      setPdfFile(inspected);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load PDF.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (mode === 'pdf-to-jpg' && initialFiles && initialFiles.length > 0) {
      handlePdfSelected(initialFiles);
      onInitialConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles, mode]);

  const handleLoadSamplePdf = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'Design_Brochure.pdf',
          title: 'Design Brochure Pages',
          pages: 3,
          accentRgb: [0.85, 0.47, 0.02],
        },
      ]);
      await handlePdfSelected([sample]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load sample PDF.');
      setIsLoading(false);
    }
  };

  const handleConvertPdfToJpg = async () => {
    if (!pdfFile) return;
    setError(null);
    setIsConverting(true);
    setConvertProgress(8);
    setProgressLabel(`Preparing ${pdfFile.pageCount} pages...`);
    try {
      const imgs = await convertPdfToImages(pdfFile.bytes, pdfFile.name, dpiScale, (p, total) => {
        setConvertProgress(Math.round((p / total) * 100));
        setProgressLabel(`Rendering page ${p} of ${total}...`);
      });
      setConvertProgress(100);
      await waitMs(200);
      setImageOutputs(imgs);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to render PDF pages.');
    } finally {
      setIsConverting(false);
      setProgressLabel(null);
    }
  };

  const handleDownloadImagesZip = async () => {
    if (!imageOutputs || !pdfFile) return;
    const zipBytes = await buildZipArchive(
      imageOutputs.map((img) => ({ name: img.name, bytes: img.bytes }))
    );
    triggerBlobDownload(zipBytes, `${stripPdfExtension(pdfFile.name)}_images.zip`, 'application/zip');
  };

  // --- JPG to PDF handlers ---
  const handleImagesSelected = (fileList: FileList | null) => {
    if (!fileList) return;
    setError(null);
    setOutputPdfBytes(null);
    const valid = Array.from(fileList).filter((f) =>
      /\.(jpe?g|png)$/i.test(f.name) || f.type === 'image/jpeg' || f.type === 'image/png'
    );
    if (valid.length === 0) {
      setError('Select JPG or PNG image files.');
      return;
    }
    const items: QueuedImage[] = valid.map((f) => ({
      id: createId(),
      file: f,
      previewUrl: URL.createObjectURL(f),
    }));
    setImages((prev) => [...prev, ...items]);
  };

  const handleLoadSampleImages = async () => {
    const sampleSpecs = [
      { name: 'Slide_01_Overview.jpg', bg: '#FEE2E2', accent: '#E5322D', title: 'Overview Slide' },
      { name: 'Slide_02_Metrics.jpg', bg: '#DBEAFE', accent: '#2563EB', title: 'Quarterly Metrics' },
    ];
    const generated: File[] = [];
    for (const spec of sampleSpecs) {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 600;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = spec.bg;
        ctx.fillRect(0, 0, 800, 600);
        ctx.fillStyle = spec.accent;
        ctx.fillRect(48, 48, 704, 10);
        ctx.fillStyle = '#111827';
        ctx.font = 'bold 40px sans-serif';
        ctx.fillText(spec.title, 48, 140);
        ctx.fillStyle = '#4B5563';
        ctx.font = '24px sans-serif';
        ctx.fillText('Generated locally in your browser for JPG-to-PDF conversion.', 48, 200);
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/jpeg', 0.9)
        );
        if (blob) {
          generated.push(new File([blob], spec.name, { type: 'image/jpeg' }));
        }
      }
    }
    setOutputPdfBytes(null);
    setImages(
      generated.map((f) => ({
        id: createId(),
        file: f,
        previewUrl: URL.createObjectURL(f),
      }))
    );
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    setOutputPdfBytes(null);
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  const handleConvertImagesToPdf = async () => {
    if (images.length === 0) return;
    setError(null);
    setIsConverting(true);
    setConvertProgress(20);
    setProgressLabel(`Embedding ${images.length} images...`);
    try {
      await waitMs(180);
      setConvertProgress(65);
      setProgressLabel('Building PDF layout...');
      const pdfBytes = await convertImagesToPdf(
        images.map((i) => i.file),
        { pageSize, orientation, margin }
      );
      setConvertProgress(100);
      await waitMs(200);
      setOutputPdfBytes(pdfBytes);
      onProcessedFile?.({ name: 'images_combined.pdf', bytes: pdfBytes, sourceTool: 'jpg-to-pdf' });
      triggerBlobDownload(pdfBytes, 'images_combined.pdf');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert images to PDF.');
    } finally {
      setIsConverting(false);
      setProgressLabel(null);
    }
  };

  if (mode === 'pdf-to-jpg') {
    if (!pdfFile) {
      return (
        <div className="space-y-4">
          {error && (
            <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          )}
          <DropZone
            title="Select a PDF to convert to JPG images"
            subtitle="Render each PDF page as a crisp JPG image directly inside your browser."
            buttonLabel="Select PDF file"
            multiple={false}
            isLoading={isLoading}
            onFilesSelected={handlePdfSelected}
            onLoadSample={handleLoadSamplePdf}
            sampleLabel="Load 3-page sample PDF"
          />
        </div>
      );
    }

    return (
      <div className="space-y-5">
        {isConverting && (
          <ProcessingOverlay
            title="Converting PDF to JPG"
            detail={progressLabel || 'Rendering pages...'}
            progress={convertProgress}
          />
        )}
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-neutral-100">
              <div>
                <h2 className="font-display text-base font-semibold text-neutral-900">
                  {pdfFile.name}
                </h2>
                <p className="text-xs font-mono tabular-nums text-neutral-500 mt-0.5">
                  {pdfFile.pageCount} pages · {formatBytes(pdfFile.size)}
                </p>
              </div>
              {imageOutputs && imageOutputs.length > 1 && (
                <button
                  type="button"
                  onClick={handleDownloadImagesZip}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5322D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
                >
                  <Archive className="h-3.5 w-3.5" />
                  <span>Download All (ZIP)</span>
                </button>
              )}
            </div>

            {imageOutputs ? (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {imageOutputs.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-lg border border-neutral-200 bg-[#FBFBFA] p-3 flex flex-col"
                  >
                    <div className="h-44 w-full overflow-hidden rounded border border-neutral-200 bg-white flex items-center justify-center">
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-neutral-900">{img.name}</p>
                        <p className="text-[11px] font-mono tabular-nums text-neutral-500">
                          {formatBytes(img.bytes.byteLength)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => triggerBlobDownload(img.bytes, img.name, 'image/jpeg')}
                        className="rounded border border-neutral-300 bg-white p-1.5 text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                        aria-label={`Download ${img.name}`}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 flex flex-col items-center justify-center py-10 text-center">
                {pdfFile.thumbnailUrl && (
                  <img
                    src={pdfFile.thumbnailUrl}
                    alt="Document cover preview"
                    className="h-52 rounded border border-neutral-200 shadow-xs mb-4"
                  />
                )}
                <p className="text-sm text-neutral-600">
                  Ready to export {pdfFile.pageCount} {pdfFile.pageCount === 1 ? 'page' : 'pages'} as JPG images.
                </p>
              </div>
            )}
          </div>

          <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
            <div>
              <h3 className="font-display text-base font-semibold text-neutral-900">
                Image Resolution
              </h3>
              <div className="mt-3 space-y-2">
                {[
                  { scale: 1.5, title: 'Standard (110 DPI)', desc: 'Compact size for web sharing' },
                  { scale: 2.0, title: 'High Quality (150 DPI)', desc: 'Sharp text and crisp visuals' },
                  { scale: 2.8, title: 'Print Ready (210 DPI)', desc: 'Maximum detail per page' },
                ].map((opt) => (
                  <button
                    key={opt.scale}
                    type="button"
                    onClick={() => {
                      setDpiScale(opt.scale);
                      setImageOutputs(null);
                    }}
                    className={`w-full rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                      dpiScale === opt.scale
                        ? 'border-neutral-900 bg-neutral-50'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <p className="text-sm font-semibold text-neutral-900">{opt.title}</p>
                    <p className="text-xs text-neutral-600 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {progressLabel && (
              <p className="text-xs font-mono text-neutral-600">{progressLabel}</p>
            )}

            <button
              type="button"
              disabled={isConverting}
              onClick={handleConvertPdfToJpg}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isConverting && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{isConverting ? 'Converting...' : 'Convert to JPG'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPdfFile(null);
                setImageOutputs(null);
              }}
              className="w-full text-center text-xs font-medium text-neutral-500 hover:text-neutral-900 py-1 cursor-pointer"
            >
              Choose a different PDF
            </button>
          </aside>
        </div>
      </div>
    );
  }

  // --- JPG to PDF UI ---
  return (
    <div className="space-y-5">
      {isConverting && (
        <ProcessingOverlay
          title="Converting images to PDF"
          detail={progressLabel || 'Building PDF document...'}
          progress={convertProgress}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <input
        ref={imgInputRef}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        multiple
        className="hidden"
        onChange={(e) => {
          handleImagesSelected(e.target.files);
          e.target.value = '';
        }}
      />

      {images.length === 0 ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleImagesSelected(e.dataTransfer.files);
          }}
          className="rounded-xl border-2 border-dashed border-neutral-300 bg-white px-6 py-16 text-center paper-grid-bg"
        >
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-neutral-200 bg-[#F7F7F5] text-neutral-800">
            <ImageIcon className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-neutral-900">
            Select JPG or PNG images to convert to PDF
          </h2>
          <p className="mt-2 text-sm text-neutral-600 max-w-md mx-auto">
            Arrange your images, pick page dimensions and margins, and compile them into a PDF locally.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => imgInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
            >
              <span>Select JPG / PNG images</span>
            </button>
            <button
              type="button"
              onClick={handleLoadSampleImages}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm font-medium text-neutral-700 hover:bg-neutral-50 whitespace-nowrap cursor-pointer"
            >
              Load 2 sample images
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
          <div className="rounded-xl border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-neutral-100">
              <div>
                <h2 className="font-display text-base font-semibold text-neutral-900">
                  Image Sequence
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {images.length} {images.length === 1 ? 'image' : 'images'} ready to convert
                </p>
              </div>
              <button
                type="button"
                onClick={() => imgInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800 whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Images</span>
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {images.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-neutral-200 bg-[#FBFBFA] p-3 flex flex-col"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono tabular-nums text-neutral-500">
                      #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveImage(idx, idx - 1)}
                        className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 disabled:opacity-30 cursor-pointer"
                        aria-label="Move earlier"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === images.length - 1}
                        onClick={() => moveImage(idx, idx + 1)}
                        className="rounded p-1 text-neutral-500 hover:bg-neutral-200/70 disabled:opacity-30 cursor-pointer"
                        aria-label="Move later"
                      >
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOutputPdfBytes(null);
                          URL.revokeObjectURL(item.previewUrl);
                          setImages((prev) => prev.filter((img) => img.id !== item.id));
                        }}
                        className="rounded p-1 text-neutral-500 hover:bg-red-50 hover:text-[#E5322D] cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="h-40 w-full overflow-hidden rounded border border-neutral-200 bg-white flex items-center justify-center">
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <p className="mt-2.5 truncate text-xs font-medium text-neutral-900">
                    {item.file.name}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Page Layout
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Page size
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['a4', 'letter', 'fit'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setPageSize(sz);
                        setOutputPdfBytes(null);
                      }}
                      className={`rounded-lg border py-2 text-xs font-medium uppercase cursor-pointer ${
                        pageSize === sz
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {sz === 'fit' ? 'Fit' : sz}
                    </button>
                  ))}
                </div>
              </div>

              {pageSize !== 'fit' && (
                <div>
                  <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                    Orientation
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['portrait', 'landscape'] as const).map((ori) => (
                      <button
                        key={ori}
                        type="button"
                        onClick={() => {
                          setOrientation(ori);
                          setOutputPdfBytes(null);
                        }}
                        className={`rounded-lg border py-2 text-xs font-medium capitalize cursor-pointer ${
                          orientation === ori
                            ? 'border-neutral-900 bg-neutral-900 text-white'
                            : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                        }`}
                      >
                        {ori}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                  Margin
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: 'None', val: 0 },
                    { label: 'Small', val: 24 },
                    { label: 'Wide', val: 48 },
                  ].map((m) => (
                    <button
                      key={m.val}
                      type="button"
                      onClick={() => {
                        setMargin(m.val);
                        setOutputPdfBytes(null);
                      }}
                      className={`rounded-lg border py-2 text-xs font-medium cursor-pointer ${
                        margin === m.val
                          ? 'border-neutral-900 bg-neutral-900 text-white'
                          : 'border-neutral-200 text-neutral-700 hover:bg-neutral-50'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {outputPdfBytes ? (
              <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-neutral-900">PDF created</p>
                    <p className="text-xs font-mono tabular-nums text-neutral-600">
                      {formatBytes(outputPdfBytes.byteLength)} · {images.length} pages
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => triggerBlobDownload(outputPdfBytes, 'images_combined.pdf')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PDF</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={isConverting}
                onClick={handleConvertImagesToPdf}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
              >
                {isConverting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{isConverting ? 'Building PDF...' : 'Convert to PDF'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
                setImages([]);
                setOutputPdfBytes(null);
              }}
              className="w-full text-center text-xs font-medium text-neutral-500 hover:text-neutral-900 py-1 cursor-pointer"
            >
              Clear images
            </button>
          </aside>
        </div>
      )}
    </div>
  );
};
