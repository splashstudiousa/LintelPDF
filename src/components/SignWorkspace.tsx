import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  Loader2,
  PenTool,
  Type,
  Upload,
} from 'lucide-react';
import { PdfFileItem, ToolId } from '../types/pdf';
import { formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import {
  inspectPdfFile,
  renderSinglePagePreview,
  stampSignatureOnPdf,
} from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface SignWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
  darkCanvas?: boolean;
}

export const SignWorkspace: React.FC<SignWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
  darkCanvas = false,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pagePreviewUrl, setPagePreviewUrl] = useState<string | null>(null);
  const [pageAspect, setPageAspect] = useState(0.707);

  // Signature creation
  const [sigMode, setSigMode] = useState<'draw' | 'type' | 'upload'>('draw');
  const [inkColor, setInkColor] = useState('#111827');
  const [typedName, setTypedName] = useState('Alex Morgan');
  const [sigDataUrl, setSigDataUrl] = useState<string | null>(null);
  const [sigBytes, setSigBytes] = useState<Uint8Array | null>(null);
  const [sigWidthPct, setSigWidthPct] = useState(26); // % of page width
  const [sigPos, setSigPos] = useState({ x: 0.62, y: 0.78 }); // normalized top-left

  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const hasDrawnRef = useRef(false);
  const pageContainerRef = useRef<HTMLDivElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [isSigning, setIsSigning] = useState(false);
  const [signProgress, setSignProgress] = useState(0);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (rawFiles: File[]) => {
    const first = rawFiles[0];
    if (!first) return;
    setError(null);
    setResultBytes(null);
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
      if (!cancelled) {
        setPagePreviewUrl(res.dataUrl);
        if (res.height > 0) setPageAspect(res.width / res.height);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [file, pageNumber]);

  const dataUrlToPngBytes = (url: string): Uint8Array => {
    const base64 = url.split(',')[1];
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  };

  // Render typed signature onto offscreen transparent PNG canvas
  useEffect(() => {
    if (sigMode !== 'type') return;
    const text = typedName.trim() || 'Signature';
    const canvas = document.createElement('canvas');
    canvas.width = 480;
    canvas.height = 160;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = inkColor;
    ctx.font = '700 68px "Caveat", cursive, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    const url = canvas.toDataURL('image/png');
    setSigDataUrl(url);
    setSigBytes(dataUrlToPngBytes(url));
    setResultBytes(null);
  }, [sigMode, typedName, inkColor]);

  // Draw pad pointer handlers
  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handleDrawStart = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoords(e);
    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    isDrawingRef.current = true;
    hasDrawnRef.current = true;
  };

  const handleDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !drawCanvasRef.current) return;
    const ctx = drawCanvasRef.current.getContext('2d');
    if (!ctx) return;
    const { x, y } = getCanvasCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleDrawEnd = () => {
    if (!isDrawingRef.current || !drawCanvasRef.current) return;
    isDrawingRef.current = false;
    if (hasDrawnRef.current) {
      const url = drawCanvasRef.current.toDataURL('image/png');
      setSigDataUrl(url);
      setSigBytes(dataUrlToPngBytes(url));
      setResultBytes(null);
    }
  };

  const clearDrawPad = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = false;
    setSigDataUrl(null);
    setSigBytes(null);
  };

  const handleUploadSig = async (files: FileList | null) => {
    const f = files?.[0];
    if (!f) return;
    const img = new Image();
    const objUrl = URL.createObjectURL(f);
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 160;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const scale = Math.min(440 / img.width, 140 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, (480 - w) / 2, (160 - h) / 2, w, h);
        const url = canvas.toDataURL('image/png');
        setSigDataUrl(url);
        setSigBytes(dataUrlToPngBytes(url));
        setResultBytes(null);
      }
      URL.revokeObjectURL(objUrl);
    };
    img.src = objUrl;
  };

  const handlePlaceClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pageContainerRef.current) return;
    const rect = pageContainerRef.current.getBoundingClientRect();
    const normW = sigWidthPct / 100;
    const normH = (normW * pageAspect) / 3; // 3:1 signature canvas ratio
    const clickX = (e.clientX - rect.left) / rect.width;
    const clickY = (e.clientY - rect.top) / rect.height;
    setSigPos({
      x: Math.max(0, Math.min(1 - normW, clickX - normW / 2)),
      y: Math.max(0, Math.min(1 - normH, clickY - normH / 2)),
    });
    setResultBytes(null);
  };

  const handleSignPdf = async () => {
    if (!file) return;
    if (!sigBytes) {
      setError('Draw, type, or upload a signature before signing the PDF.');
      return;
    }
    setError(null);
    setIsSigning(true);
    setSignProgress(25);
    try {
      await waitMs(180);
      setSignProgress(65);
      const normW = sigWidthPct / 100;
      const normH = (normW * pageAspect) / 3;
      const out = await stampSignatureOnPdf(file.bytes, {
        pageNumber,
        signaturePngBytes: sigBytes,
        normX: sigPos.x,
        normY: sigPos.y,
        normWidth: normW,
        normHeight: normH,
      });
      setSignProgress(100);
      await waitMs(180);
      const outName = `${stripPdfExtension(file.name)}_signed.pdf`;
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: 'sign' });
      triggerBlobDownload(out, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign PDF.');
    } finally {
      setIsSigning(false);
    }
  };

  const handleLoadSample = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'Freelance_Service_Contract.pdf',
          title: 'Freelance Service Contract',
          pages: 2,
          accentRgb: [0.15, 0.39, 0.92],
        },
      ]);
      await handleFileSelected([sample]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load sample PDF.');
      setIsLoading(false);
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
          title="Select a PDF document to sign"
          subtitle="Draw, type, or upload your signature and stamp it onto any page locally in your browser."
          buttonLabel="Select PDF file"
          multiple={false}
          isLoading={isLoading}
          onFilesSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
          sampleLabel="Load sample contract PDF"
        />
      </div>
    );
  }

  const normW = sigWidthPct / 100;
  const normH = (normW * pageAspect) / 3;

  return (
    <div className="space-y-5">
      {isSigning && (
        <ProcessingOverlay
          title="Signing PDF document"
          detail={`Stamping signature on page ${pageNumber}...`}
          progress={signProgress}
        />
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
              <h2 className="font-display text-base font-semibold text-neutral-900">{file.name}</h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Click anywhere on the page below to position your signature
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
              ref={pageContainerRef}
              onClick={handlePlaceClick}
              className="relative inline-block cursor-crosshair overflow-hidden rounded border border-neutral-300 bg-white shadow-sm select-none"
            >
              {pagePreviewUrl && (
                <img
                  src={pagePreviewUrl}
                  alt={`Page ${pageNumber}`}
                  draggable={false}
                  className="max-h-[540px] w-auto block"
                />
              )}

              {sigDataUrl && (
                <div
                  style={{
                    left: `${sigPos.x * 100}%`,
                    top: `${sigPos.y * 100}%`,
                    width: `${normW * 100}%`,
                    height: `${normH * 100}%`,
                  }}
                  className="pointer-events-none absolute rounded border border-dashed border-[#2563EB] bg-[#2563EB]/[0.05] flex items-center justify-center"
                >
                  <img
                    src={sigDataUrl}
                    alt="Signature overlay"
                    className="h-full w-full object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5 lg:sticky lg:top-6">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Create Signature
            </h3>

            <div className="mt-3 grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1">
              {[
                { id: 'draw' as const, label: 'Draw', icon: PenTool },
                { id: 'type' as const, label: 'Type', icon: Type },
                { id: 'upload' as const, label: 'Image', icon: Upload },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSigMode(tab.id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      sigMode === tab.id
                        ? 'bg-white text-neutral-900 shadow-xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-700">Ink color</span>
            <div className="flex items-center gap-2">
              {['#111827', '#1D4ED8', '#E5322D'].map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setInkColor(hex)}
                  style={{ backgroundColor: hex }}
                  className={`h-6 w-6 rounded-full border-2 cursor-pointer ${
                    inkColor === hex ? 'border-neutral-900 scale-110' : 'border-white'
                  }`}
                  aria-label={`Ink color ${hex}`}
                />
              ))}
            </div>
          </div>

          {sigMode === 'draw' && (
            <div className="space-y-2">
              <div className="relative rounded-lg border border-neutral-300 bg-[#FBFBFA] overflow-hidden">
                <canvas
                  ref={drawCanvasRef}
                  width={480}
                  height={160}
                  onPointerDown={handleDrawStart}
                  onPointerMove={handleDrawMove}
                  onPointerUp={handleDrawEnd}
                  onPointerCancel={handleDrawEnd}
                  className="h-28 w-full touch-none cursor-crosshair"
                />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-neutral-500">Draw smoothly above</span>
                <button
                  type="button"
                  onClick={clearDrawPad}
                  className="inline-flex items-center gap-1 text-xs font-medium text-neutral-600 hover:text-[#E5322D] cursor-pointer"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  <span>Clear pad</span>
                </button>
              </div>
            </div>
          )}

          {sigMode === 'type' && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-neutral-700">
                Full name
              </label>
              <input
                type="text"
                value={typedName}
                onChange={(e) => setTypedName(e.target.value)}
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm text-neutral-900"
                placeholder="Type your signature"
              />
              {sigDataUrl && (
                <div className="rounded-lg border border-neutral-200 bg-[#FBFBFA] p-2 flex items-center justify-center h-20">
                  <img src={sigDataUrl} alt="Typed signature" className="max-h-full object-contain" />
                </div>
              )}
            </div>
          )}

          {sigMode === 'upload' && (
            <div>
              <input
                ref={uploadInputRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => handleUploadSig(e.target.files)}
              />
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="w-full rounded-lg border border-dashed border-neutral-300 bg-[#FBFBFA] py-5 text-xs font-medium text-neutral-700 hover:border-neutral-400 cursor-pointer"
              >
                Upload PNG / JPG signature image
              </button>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-neutral-700 mb-1">
              Signature size ({sigWidthPct}% page width)
            </label>
            <input
              type="range"
              min={14}
              max={48}
              value={sigWidthPct}
              onChange={(e) => {
                setSigWidthPct(Number(e.target.value));
                setResultBytes(null);
              }}
              className="w-full accent-[#E5322D]"
            />
          </div>

          {resultBytes ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neutral-900">PDF signed</p>
                  <p className="text-xs font-mono tabular-nums text-neutral-600">
                    {formatBytes(resultBytes.byteLength)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  triggerBlobDownload(resultBytes, `${stripPdfExtension(file.name)}_signed.pdf`)
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Signed PDF</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isSigning || !sigBytes}
              onClick={handleSignPdf}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isSigning ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PenTool className="h-4 w-4" />
              )}
              <span>{isSigning ? 'Signing...' : 'Sign & Download PDF'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setFile(null);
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
