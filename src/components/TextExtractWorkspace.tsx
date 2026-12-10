import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { PdfFileItem } from '../types/pdf';
import { formatBytes, stripPdfExtension, triggerBlobDownload, waitMs } from '../utils/format';
import { extractPdfToMarkdown, inspectPdfFile } from '../utils/pdfEngine';
import { generateSamplePdfFiles } from '../utils/samplePdf';
import { DropZone } from './DropZone';
import { ProcessingOverlay } from './ProcessingOverlay';

interface TextExtractWorkspaceProps {
  initialFiles?: File[];
  onInitialConsumed?: () => void;
}

export const TextExtractWorkspace: React.FC<TextExtractWorkspaceProps> = ({
  initialFiles,
  onInitialConsumed,
}) => {
  const [file, setFile] = useState<PdfFileItem | null>(null);
  const [markdown, setMarkdown] = useState('');
  const [plainText, setPlainText] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [viewFormat, setViewFormat] = useState<'markdown' | 'text'>('markdown');
  const [copied, setCopied] = useState(false);

  const [isExtracting, setIsExtracting] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [stageLabel, setStageLabel] = useState('Reading text layers...');
  const [error, setError] = useState<string | null>(null);

  const runExtraction = async (rawFile: File) => {
    setError(null);
    setIsExtracting(true);
    setProgressPct(15);
    setStageLabel(`Inspecting ${rawFile.name}...`);
    try {
      const inspected = await inspectPdfFile(rawFile);
      setFile(inspected);
      const res = await extractPdfToMarkdown(inspected.bytes, inspected.name, (p, total) => {
        setProgressPct(Math.round(20 + (p / total) * 80));
        setStageLabel(`Extracting page ${p} of ${total}...`);
      });
      await waitMs(180);
      setMarkdown(res.markdown);
      setPlainText(res.plainText);
      setWordCount(res.wordCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract PDF text.');
    } finally {
      setIsExtracting(false);
    }
  };

  useEffect(() => {
    if (initialFiles && initialFiles.length > 0) {
      runExtraction(initialFiles[0]);
      onInitialConsumed?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialFiles]);

  const handleLoadSample = async () => {
    const [sample] = await generateSamplePdfFiles([
      {
        fileName: 'Product_Architecture_Brief.pdf',
        title: 'Product Architecture Brief',
        pages: 3,
        accentRgb: [0.01, 0.52, 0.78],
      },
    ]);
    await runExtraction(sample);
  };

  const activeText = viewFormat === 'markdown' ? markdown : plainText;

  const handleCopy = async () => {
    if (!activeText) return;
    await navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!file || !activeText) return;
    const encoder = new TextEncoder();
    const bytes = encoder.encode(activeText);
    const ext = viewFormat === 'markdown' ? 'md' : 'txt';
    const mime = viewFormat === 'markdown' ? 'text/markdown' : 'text/plain';
    triggerBlobDownload(bytes, `${stripPdfExtension(file.name)}.${ext}`, mime);
  };

  if (!file) {
    return (
      <div className="space-y-4">
        {isExtracting && (
          <ProcessingOverlay
            title="Extracting PDF to Markdown"
            detail={stageLabel}
            progress={progressPct}
          />
        )}
        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        )}
        <DropZone
          title="Select a PDF to convert to Markdown"
          subtitle="Extract structured headings, paragraphs, and clean plain text directly inside your browser."
          buttonLabel="Select PDF file"
          multiple={false}
          isLoading={isExtracting}
          onFilesSelected={(fs) => fs[0] && runExtraction(fs[0])}
          onLoadSample={handleLoadSample}
          sampleLabel="Load 3-page sample PDF"
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {isExtracting && (
        <ProcessingOverlay
          title="Extracting PDF to Markdown"
          detail={stageLabel}
          progress={progressPct}
        />
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-neutral-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#E0F2FE] text-[#0284C7]">
              <FileCode2 className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900">{file.name}</h2>
              <p className="text-xs font-mono tabular-nums text-neutral-500">
                {file.pageCount} pages · {wordCount} words · {formatBytes(file.size)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1">
              <button
                type="button"
                onClick={() => setViewFormat('markdown')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  viewFormat === 'markdown' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600'
                }`}
              >
                Markdown (.md)
              </button>
              <button
                type="button"
                onClick={() => setViewFormat('text')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  viewFormat === 'text' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600'
                }`}
              >
                Plain Text (.txt)
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-800 hover:bg-neutral-50 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#E5322D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C92520] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download .{viewFormat === 'markdown' ? 'md' : 'txt'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setFile(null);
                setMarkdown('');
                setPlainText('');
              }}
              className="text-xs font-medium text-neutral-500 hover:text-neutral-900 px-2 cursor-pointer"
            >
              New PDF
            </button>
          </div>
        </div>

        <textarea
          readOnly
          value={activeText || 'No selectable text found on this PDF (it may be a scanned image PDF).'}
          className="h-[440px] w-full rounded-lg border border-neutral-200 bg-[#FBFBFA] p-4 font-mono text-xs sm:text-sm text-neutral-800 leading-relaxed focus:outline-none"
        />
      </div>
    </div>
  );
};
