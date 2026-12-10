import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileCode2,
  FileText,
  Upload,
  Wrench,
} from 'lucide-react';
import { ToolId } from '../types/pdf';
import { formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import { convertHtmlToPdf, repairPdfDocument } from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface HtmlRepairWorkspaceProps {
  mode: 'html-to-pdf' | 'repair-pdf';
  initialFiles?: File[];
  onInitialConsumed?: () => void;
  onProcessedFile?: (file: { name: string; bytes: Uint8Array; sourceTool: ToolId }) => void;
}

const SAMPLE_HTML = `<h1>Quarterly Architecture Review</h1>
<p>This document was converted from clean HTML markup locally inside browser memory without sending data to remote servers.</p>
<h2>Key Deliverables</h2>
<ul>
  <li>Zero-upload browser PDF conversion</li>
  <li>Consistent A4 and US Letter pagination</li>
  <li>Automatic heading, paragraph, and list spacing</li>
</ul>
<hr />
<p>Prepared by LintelPDF Document Workspace.</p>`;

export const HtmlRepairWorkspace: React.FC<HtmlRepairWorkspaceProps> = ({
  mode,
  initialFiles,
  onInitialConsumed,
  onProcessedFile,
}) => {
  // HTML to PDF state
  const [htmlInput, setHtmlInput] = useState(SAMPLE_HTML);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [docTitle, setDocTitle] = useState('Converted HTML Document');
  const htmlFileRef = useRef<HTMLInputElement>(null);

  // Repair PDF state
  const [repairFileName, setRepairFileName] = useState<string | null>(null);
  const [repairInputBytes, setRepairInputBytes] = useState<Uint8Array | null>(null);
  const [repairSummary, setRepairSummary] = useState<{
    mode: 'structural' | 'raster-recovery';
    pageCount: number;
    outputBytes: number;
  } | null>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [resultBytes, setResultBytes] = useState<Uint8Array | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLoadRepairFile = async (files: File[]) => {
    const first = files[0];
    if (!first) return;
    setError(null);
    setResultBytes(null);
    setRepairSummary(null);
    const buf = new Uint8Array(await first.arrayBuffer());
    setRepairFileName(first.name);
    setRepairInputBytes(buf);
  };

  useEffect(() => {
    if (mode === 'repair-pdf' && initialFiles && initialFiles.length > 0) {
      handleLoadRepairFile(initialFiles);
      onInitialConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles, mode]);

  const handleLoadSampleBroken = async () => {
    const [sample] = await generateSamplePdfFiles([
      {
        fileName: 'Damaged_Report_Copy.pdf',
        title: 'Annual Financial Appendix',
        pages: 3,
        accentRgb: [0.08, 0.5, 0.24],
      },
    ]);
    await handleLoadRepairFile([sample]);
  };

  const handleConvertHtml = async () => {
    setError(null);
    setIsProcessing(true);
    setProgressPct(45);
    try {
      await waitMs(120);
      const out = await convertHtmlToPdf(htmlInput, { pageSize, title: docTitle });
      setProgressPct(100);
      await waitMs(100);
      const outName = `${docTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'document'}.pdf`;
      setResultBytes(out);
      onProcessedFile?.({ name: outName, bytes: out, sourceTool: 'html-to-pdf' });
      triggerBlobDownload(out, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to convert HTML.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunRepair = async () => {
    if (!repairInputBytes || !repairFileName) return;
    setError(null);
    setIsProcessing(true);
    setProgressPct(10);
    try {
      const res = await repairPdfDocument(repairInputBytes, (pct) => setProgressPct(pct));
      const outName = `${stripPdfExtension(repairFileName)}_repaired.pdf`;
      setResultBytes(res.bytes);
      setRepairSummary({
        mode: res.mode,
        pageCount: res.pageCount,
        outputBytes: res.bytes.byteLength,
      });
      onProcessedFile?.({ name: outName, bytes: res.bytes, sourceTool: 'repair-pdf' });
      triggerBlobDownload(res.bytes, outName);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to repair PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (mode === 'html-to-pdf') {
    return (
      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {isProcessing && (
          <ProcessingOverlay
            title="Rendering HTML to PDF..."
            detail="Laying out paginated PDF sheets..."
            progress={progressPct}
          />
        )}

        <input
          ref={htmlFileRef}
          type="file"
          accept=".html,.htm,text/html"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) {
              const txt = await f.text();
              setHtmlInput(txt);
              setDocTitle(f.name.replace(/\.(html|htm)$/i, ''));
              setResultBytes(null);
            }
            e.target.value = '';
          }}
        />

        <div className="lg:col-span-8 rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-neutral-900">
              <FileCode2 className="h-4 w-4 text-[#0284C7]" />
              <span>HTML Markup Source</span>
            </div>
            <button
              type="button"
              onClick={() => htmlFileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-[#FAFAFA] px-3 py-1.5 text-xs font-semibold text-neutral-800 hover:bg-neutral-100 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Load .html file</span>
            </button>
          </div>
          <textarea
            value={htmlInput}
            onChange={(e) => {
              setHtmlInput(e.target.value);
              setResultBytes(null);
            }}
            rows={14}
            spellCheck={false}
            className="w-full rounded-lg border border-neutral-200 bg-[#FAFAFA] p-3.5 font-mono text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
          />
        </div>

        <aside className="lg:col-span-4 rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
          <h2 className="font-display text-base font-bold text-neutral-900">PDF Output Options</h2>
          <label className="block text-xs font-semibold text-neutral-700">
            Document title
            <input
              type="text"
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-neutral-200 px-3 py-2 text-xs text-neutral-900"
            />
          </label>
          <div>
            <p className="text-xs font-semibold text-neutral-700">Paper size</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {(['a4', 'letter'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPageSize(sz)}
                  className={`rounded-lg border py-2 text-xs font-semibold uppercase cursor-pointer ${
                    pageSize === sz
                      ? 'border-neutral-900 bg-neutral-900 text-white'
                      : 'border-neutral-200 bg-[#FAFAFA] text-neutral-700'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <button
            type="button"
            disabled={!htmlInput.trim() || isProcessing}
            onClick={handleConvertHtml}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-4 py-3 text-sm font-semibold text-white hover:bg-[#C92520] disabled:opacity-45 cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Convert HTML to PDF</span>
          </button>

          {resultBytes && (
            <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-800 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
              <span>Converted locally ({formatBytes(resultBytes.byteLength)}).</span>
            </div>
          )}
        </aside>
      </div>
    );
  }

  // Repair PDF UI
  if (!repairInputBytes) {
    return (
      <div className="space-y-4">
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        <DropZone
          multiple={false}
          title="Select a damaged or corrupted PDF to repair"
          subtitle="Attempts structural PDF object recovery and resilient page reconstruction locally."
          buttonLabel="Select PDF file"
          onFilesSelected={handleLoadRepairFile}
          onLoadSample={handleLoadSampleBroken}
          sampleLabel="Try with sample PDF"
        />
      </div>
    );
  }

  return (
    <div className="relative rounded-xl border border-neutral-200 bg-white p-6 space-y-5 max-w-2xl mx-auto">
      {isProcessing && (
        <ProcessingOverlay
          title="Repairing PDF structure..."
          detail="Rebuilding object tables & recovering pages..."
          progress={progressPct}
        />
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-neutral-900">{repairFileName}</p>
            <p className="text-xs text-neutral-500 tabular-nums">
              {formatBytes(repairInputBytes.byteLength)} · Ready for local recovery
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setRepairInputBytes(null);
            setRepairFileName(null);
            setResultBytes(null);
            setRepairSummary(null);
          }}
          className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 cursor-pointer"
        >
          Choose another file
        </button>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {repairSummary && (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-xs sm:text-sm text-green-900 flex items-start gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">
              PDF recovered successfully ({repairSummary.pageCount} pages · {formatBytes(repairSummary.outputBytes)})
            </p>
            <p className="mt-1 text-green-800">
              Method used:{' '}
              {repairSummary.mode === 'structural'
                ? 'Clean structural PDF object tree rebuild'
                : 'Page-by-page resilient raster recovery'}
              .
            </p>
          </div>
        </div>
      )}

      <button
        type="button"
        disabled={isProcessing}
        onClick={handleRunRepair}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5322D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#C92520] cursor-pointer"
      >
        <Wrench className="h-4 w-4" />
        <span>Repair & Download PDF</span>
      </button>
    </div>
  );
};
