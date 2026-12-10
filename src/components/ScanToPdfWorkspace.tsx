import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Download,
  ImagePlus,
  RotateCw,
  Trash2,
  VideoOff,
} from 'lucide-react';
import { ScanFilterMode, ScanPageItem, ToolId } from '../types/pdf';
import { createId, formatBytes, triggerBlobDownload, waitMs } from '../utils/format';
import { applyScanFilterToDataUrl, buildPdfFromScans } from '../utils/pdfEngine';
import { ProcessingOverlay } from './ProcessingOverlay';

interface ScanToPdfWorkspaceProps {
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

export const ScanToPdfWorkspace: React.FC<ScanToPdfWorkspaceProps> = ({ onProcessedFile }) => {
  const [scans, setScans] = useState<ScanPageItem[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter' | 'fit'>('a4');
  const [defaultFilter, setDefaultFilter] = useState<ScanFilterMode>('enhanced');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      });
    } catch {
      setCameraError('Camera access was blocked or unavailable. Upload document photos below instead.');
    }
  };

  const captureFromCamera = async () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 960;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const rawDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    const filteredDataUrl = await applyScanFilterToDataUrl(rawDataUrl, defaultFilter);
    setResultBytes(null);
    setScans((prev) => [
      ...prev,
      {
        id: createId(),
        name: `Scan_${prev.length + 1}.jpg`,
        rawDataUrl,
        filteredDataUrl,
        filter: defaultFilter,
        rotation: 0,
      },
    ]);
  };

  const handlePhotoUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const items: ScanPageItem[] = [];
    for (const f of Array.from(fileList)) {
      if (!f.type.startsWith('image/')) continue;
      const rawDataUrl = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onload = () => resolve(typeof r.result === 'string' ? r.result : '');
        r.readAsDataURL(f);
      });
      if (!rawDataUrl) continue;
      const filteredDataUrl = await applyScanFilterToDataUrl(rawDataUrl, defaultFilter);
      items.push({
        id: createId(),
        name: f.name,
        rawDataUrl,
        filteredDataUrl,
        filter: defaultFilter,
        rotation: 0,
      });
    }
    setResultBytes(null);
    setScans((prev) => [...prev, ...items]);
  };

  const updateItemFilter = async (id: string, filter: ScanFilterMode) => {
    const target = scans.find((s) => s.id === id);
    if (!target) return;
    const filteredDataUrl = await applyScanFilterToDataUrl(target.rawDataUrl, filter);
    setResultBytes(null);
    setScans((prev) =>
      prev.map((s) => (s.id === id ? { ...s, filter, filteredDataUrl } : s))
    );
  };

  const rotateItem = (id: string) => {
    setResultBytes(null);
    setScans((prev) =>
      prev.map((s) => (s.id === id ? { ...s, rotation: (s.rotation + 90) % 360 } : s))
    );
  };

  const handleExport = async () => {
    if (scans.length === 0) return;
    setIsExporting(true);
    setProgressPct(35);
    try {
      await waitMs(150);
      const out = await buildPdfFromScans(scans, pageSize);
      setProgressPct(100);
      await waitMs(120);
      const outName = 'Scanned_Document.pdf';
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: 'scan-to-pdf' });
      triggerBlobDownload(out, outName);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative space-y-6">
      {isExporting && (
        <ProcessingOverlay
          title="Building scanned PDF..."
          detail="Compiling enhanced pages locally..."
          progress={progressPct}
        />
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        className="hidden"
        onChange={(e) => {
          handlePhotoUpload(e.target.files);
          e.target.value = '';
        }}
      />

      {/* Capture / Upload Bar */}
      <div className="rounded-xl border border-neutral-200 bg-white p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-neutral-900">
              Capture from Camera or Upload Photos
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Enhance document contrast locally before compiling a clean PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-[#FAFAFA] px-4 py-2 text-xs font-semibold text-neutral-900 hover:bg-neutral-100 cursor-pointer"
              >
                <Camera className="h-4 w-4 text-[#E5322D]" />
                <span>Open Camera</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                <VideoOff className="h-4 w-4" />
                <span>Stop Camera</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Upload Document Photos</span>
            </button>
          </div>
        </div>

        {cameraError && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {cameraError}
          </p>
        )}

        {cameraActive && (
          <div className="rounded-xl border border-neutral-200 bg-black overflow-hidden flex flex-col items-center p-4 gap-3">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="max-h-[360px] w-auto rounded-lg"
            />
            <button
              type="button"
              onClick={captureFromCamera}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>Snap Page</span>
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-neutral-100 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-700">Default filter:</span>
            {(['original', 'enhanced', 'bw'] as ScanFilterMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDefaultFilter(mode)}
                className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                  defaultFilter === mode
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {mode === 'bw' ? 'B&W Crisp' : mode === 'enhanced' ? 'Enhanced' : 'Original'}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold text-neutral-700">Paper size:</span>
            {(['a4', 'letter', 'fit'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setPageSize(sz)}
                className={`rounded-md px-2.5 py-1 font-medium uppercase cursor-pointer ${
                  pageSize === sz
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Captured Pages Grid */}
      {scans.length > 0 && (
        <div className="rounded-xl border border-neutral-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-display text-sm font-bold text-neutral-900 tabular-nums">
              Scanned Pages ({scans.length})
            </h3>
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5322D] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
            >
              <Download className="h-4 w-4" />
              <span>Export Scanned PDF</span>
            </button>
          </div>

          {resultBytes && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
              <span>Compiled PDF ready ({formatBytes(resultBytes.byteLength)}).</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {scans.map((scan, idx) => (
              <div
                key={scan.id}
                className="rounded-xl border border-neutral-200 bg-[#FAFAFA] p-3 flex flex-col justify-between gap-3"
              >
                <div className="aspect-[3/4] overflow-hidden rounded-lg bg-white border border-neutral-200 flex items-center justify-center">
                  <img
                    src={scan.filteredDataUrl}
                    alt={`Scan ${idx + 1}`}
                    style={{ transform: `rotate(${scan.rotation}deg)` }}
                    className="max-h-full max-w-full object-contain transition-transform"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-neutral-700">
                    <span className="truncate">Page {idx + 1}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => rotateItem(scan.id)}
                        className="p-1 rounded hover:bg-neutral-200 cursor-pointer"
                        aria-label="Rotate scan"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setScans((p) => p.filter((s) => s.id !== scan.id))}
                        className="p-1 rounded text-red-600 hover:bg-red-50 cursor-pointer"
                        aria-label="Delete scan"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['original', 'enhanced', 'bw'] as ScanFilterMode[]).map((fMode) => (
                      <button
                        key={fMode}
                        type="button"
                        onClick={() => updateItemFilter(scan.id, fMode)}
                        className={`rounded py-1 text-[11px] font-medium cursor-pointer ${
                          scan.filter === fMode
                            ? 'bg-neutral-900 text-white'
                            : 'bg-white border border-neutral-200 text-neutral-600'
                        }`}
                      >
                        {fMode === 'bw' ? 'B&W' : fMode === 'enhanced' ? 'Boost' : 'Raw'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
