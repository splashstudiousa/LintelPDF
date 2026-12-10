import React, { useEffect, useState } from 'react';
import { CheckCircle2, Contrast, Download, FileText, Loader2 } from 'lucide-react';
import { PdfFileItem, ToolId } from '../types/pdf';
import { formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import { convertPdfToGrayscale, inspectPdfFile } from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface GrayscaleWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

export const GrayscaleWorkspace: React.FC<GrayscaleWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [dpiScale, setDpiScale] = useState(1.65);
  const [isLoading, setIsLoading] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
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

  const handleLoadSample = async () => {
    setIsLoading(true);
    try {
      const [sample] = await generateSamplePdfFiles([
        {
          fileName: 'Color_Marketing_Report.pdf',
          title: 'Color Marketing Report',
          pages: 3,
          accentRgb: [0.89, 0.2, 0.18],
        },
      ]);
      await handleFileSelected([sample]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setError(null);
    setIsConverting(true);
    setProgressPct(8);
    try {
      const out = await convertPdfToGrayscale(file.bytes, dpiScale, (pct) => {
        setProgressPct(pct);
      });
      await waitMs(180);
      const outName = `${stripPdfExtension(file.name)}_grayscale.pdf`;
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: 'grayscale' });
      triggerBlobDownload(out, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert PDF to grayscale.');
    } finally {
      setIsConverting(false);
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
          title="Select a PDF to convert to Grayscale"
          subtitle="Convert color pages to balanced black-and-white monochrome for printing and compact archiving."
          buttonLabel="Select PDF file"
          multiple={false}
          isLoading={isLoading}
          onFilesSelected={handleFileSelected}
          onLoadSample={handleLoadSample}
          sampleLabel="Load 3-page sample PDF"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isConverting && (
        <ProcessingOverlay
          title="Converting PDF to grayscale"
          detail={`Converting ${file.pageCount} pages to monochrome...`}
          progress={progressPct}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
        <div className="rounded-xl border border-neutral-200 bg-white p-6 flex flex-col items-center justify-center min-h-[360px]">
          {file.thumbnailUrl ? (
            <img
              src={file.thumbnailUrl}
              alt="Grayscale preview"
              className="max-h-72 rounded border border-neutral-200 shadow-xs grayscale"
            />
          ) : (
            <FileText className="h-14 w-14 text-neutral-300" />
          )}
          <p className="mt-4 text-sm font-semibold text-neutral-900">{file.name}</p>
          <p className="mt-1 text-xs font-mono tabular-nums text-neutral-500">
            {file.pageCount} pages · Original: {formatBytes(file.size)}
          </p>
        </div>

        <aside className="rounded-xl border border-neutral-200 bg-white p-5 space-y-5">
          <div>
            <h3 className="font-display text-base font-semibold text-neutral-900">
              Output Resolution
            </h3>
            <div className="mt-3 space-y-2">
              {[
                { scale: 1.4, title: 'Web / Email (100 DPI)', desc: 'Compact monochrome PDF' },
                { scale: 1.65, title: 'Standard Print (120 DPI)', desc: 'Balanced clarity & size' },
                { scale: 2.2, title: 'High Detail Print (160 DPI)', desc: 'Crisp diagrams and text' },
              ].map((opt) => (
                <button
                  key={opt.scale}
                  type="button"
                  onClick={() => {
                    setDpiScale(opt.scale);
                    setResultBytes(null);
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

          {resultBytes ? (
            <div className="space-y-3 rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-neutral-900">Grayscale PDF ready</p>
                  <p className="text-xs font-mono tabular-nums text-neutral-600">
                    {formatBytes(resultBytes.byteLength)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  triggerBlobDownload(resultBytes, `${stripPdfExtension(file.name)}_grayscale.pdf`)
                }
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#C92520] whitespace-nowrap cursor-pointer"
              >
                <Download className="h-4 w-4" />
                <span>Download Grayscale PDF</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isConverting}
              onClick={handleConvert}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-50 whitespace-nowrap cursor-pointer"
            >
              {isConverting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Contrast className="h-4 w-4" />
              )}
              <span>{isConverting ? 'Converting...' : 'Convert to Grayscale'}</span>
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
