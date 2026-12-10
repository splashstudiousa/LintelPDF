import { PDFDocument, degrees } from 'pdf-lib';
import {
  PdfWorkflow,
  WorkflowRunProgress,
  WorkflowRunResult,
  WorkflowStep,
  WorkflowStepConfig,
  WorkflowStepLog,
  WorkflowToolId,
} from '../types/workflow';
import { createId, stripPdfExtension } from './format';
import {
  applyCropToPdf,
  applyPageNumbersToPdf,
  applyWatermarkToPdf,
  buildZipArchive,
  compressPdfFile,
  convertPdfToGrayscale,
  convertPdfToImages,
  extractPdfToMarkdown,
  inspectPdfFile,
  mergePdfs,
  savePdfMetadata,
  splitPdfByFixedInterval,
  stampSignatureOnPdf,
} from './pdfEngine';

const WORKFLOWS_STORAGE_KEY = 'lintelpdf_workflows_v1';
const LEGACY_WORKFLOWS_STORAGE_KEY = 'foliopdf_workflows_v1';

export const WORKFLOW_TOOL_OPTIONS: {
  id: WorkflowToolId;
  terminalOnly?: boolean;
}[] = [
  { id: 'merge' },
  { id: 'compress' },
  { id: 'rotate' },
  { id: 'watermark' },
  { id: 'page-numbers' },
  { id: 'crop' },
  { id: 'grayscale' },
  { id: 'metadata' },
  { id: 'sign' },
  { id: 'split', terminalOnly: true },
  { id: 'pdf-to-jpg', terminalOnly: true },
  { id: 'pdf-to-markdown', terminalOnly: true },
];

export function getDefaultStepConfig(toolId: WorkflowToolId): WorkflowStepConfig {
  switch (toolId) {
    case 'merge':
      return { kind: 'merge' };
    case 'compress':
      return { kind: 'compress', level: 'recommended' };
    case 'rotate':
      return { kind: 'rotate', angle: 90 };
    case 'watermark':
      return {
        kind: 'watermark',
        text: 'CONFIDENTIAL',
        opacity: 0.24,
        fontSize: 42,
        angle: -38,
        colorHex: '#E5322D',
      };
    case 'page-numbers':
      return {
        kind: 'page-numbers',
        position: 'bottom-center',
        format: 'page-of-total',
        startFrom: 1,
        fontSize: 11,
      };
    case 'crop':
      return { kind: 'crop', marginPt: 18 };
    case 'grayscale':
      return { kind: 'grayscale', dpiScale: 1.5 };
    case 'metadata':
      return { kind: 'metadata', stripAll: true, title: '', author: '' };
    case 'sign':
      return {
        kind: 'sign',
        signerName: 'Alex Morgan',
        style: 'script',
        position: 'bottom-right',
        pages: 'last',
      };
    case 'split':
      return { kind: 'split', interval: 1 };
    case 'pdf-to-jpg':
      return { kind: 'pdf-to-jpg', dpiScale: 2.0 };
    case 'pdf-to-markdown':
      return { kind: 'pdf-to-markdown' };
  }
}

export function createWorkflowStep(toolId: WorkflowToolId): WorkflowStep {
  return {
    id: createId(),
    toolId,
    config: getDefaultStepConfig(toolId),
  };
}

export function createStarterWorkflows(): PdfWorkflow[] {
  const now = Date.now();
  return [
    {
      id: 'starter-contract-pack',
      name: 'Contract Pack & Sign',
      description: 'Merge exhibits, stamp Confidential watermark, and sign the final page.',
      enabled: true,
      createdAt: now - 86400000 * 3,
      updatedAt: now - 86400000 * 3,
      runCount: 0,
      steps: [
        { id: createId(), toolId: 'merge', config: { kind: 'merge' } },
        {
          id: createId(),
          toolId: 'watermark',
          config: {
            kind: 'watermark',
            text: 'CONFIDENTIAL',
            opacity: 0.2,
            fontSize: 44,
            angle: -38,
            colorHex: '#E5322D',
          },
        },
        {
          id: createId(),
          toolId: 'sign',
          config: {
            kind: 'sign',
            signerName: 'Alex Morgan',
            style: 'script',
            position: 'bottom-right',
            pages: 'last',
          },
        },
      ],
    },
    {
      id: 'starter-privacy-archive',
      name: 'Private Archive & Shrink',
      description: 'Convert to grayscale, scrub hidden metadata, and compress for sharing.',
      enabled: true,
      createdAt: now - 86400000 * 2,
      updatedAt: now - 86400000 * 2,
      runCount: 0,
      steps: [
        { id: createId(), toolId: 'grayscale', config: { kind: 'grayscale', dpiScale: 1.45 } },
        {
          id: createId(),
          toolId: 'metadata',
          config: { kind: 'metadata', stripAll: true, title: '', author: '' },
        },
        { id: createId(), toolId: 'compress', config: { kind: 'compress', level: 'recommended' } },
      ],
    },
    {
      id: 'starter-report-polish',
      name: 'Report Number & Compress',
      description: 'Add header/footer page numbering and reduce file size cleanly.',
      enabled: true,
      createdAt: now - 86400000,
      updatedAt: now - 86400000,
      runCount: 0,
      steps: [
        {
          id: createId(),
          toolId: 'page-numbers',
          config: {
            kind: 'page-numbers',
            position: 'bottom-center',
            format: 'page-of-total',
            startFrom: 1,
            fontSize: 11,
          },
        },
        { id: createId(), toolId: 'compress', config: { kind: 'compress', level: 'recommended' } },
      ],
    },
  ];
}

export function loadSavedWorkflows(): PdfWorkflow[] {
  if (typeof window === 'undefined') return createStarterWorkflows();
  try {
    const raw =
      window.localStorage.getItem(WORKFLOWS_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_WORKFLOWS_STORAGE_KEY);
    if (!raw) {
      const starters = createStarterWorkflows();
      window.localStorage.setItem(WORKFLOWS_STORAGE_KEY, JSON.stringify(starters));
      return starters;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createStarterWorkflows();
    return parsed as PdfWorkflow[];
  } catch {
    return createStarterWorkflows();
  }
}

export function persistWorkflows(workflows: PdfWorkflow[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WORKFLOWS_STORAGE_KEY, JSON.stringify(workflows));
  } catch {
    // Ignore storage quota issues
  }
}

function renderSignaturePngBytes(
  signerName: string,
  style: 'script' | 'serif' | 'sans'
): Uint8Array {
  const text = signerName.trim() || 'Signed';
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 140;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const fontSpec =
      style === 'script'
        ? 'italic 600 54px Georgia, "Times New Roman", serif'
        : style === 'serif'
          ? '600 44px Georgia, "Times New Roman", serif'
          : '600 40px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.font = fontSpec;
    ctx.fillStyle = '#0F172A';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 18, 66, canvas.width - 36);

    // Clean signature underline accent
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(18, 108);
    ctx.lineTo(Math.min(canvas.width - 18, 18 + Math.max(120, text.length * 24)), 108);
    ctx.stroke();
  }
  const dataUrl = canvas.toDataURL('image/png');
  const base64 = dataUrl.split(',')[1] ?? '';
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

async function rotateAllPages(bytes: Uint8Array, angle: 90 | 180 | 270): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  for (const page of doc.getPages()) {
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + angle) % 360));
  }
  return await doc.save({ useObjectStreams: true });
}

export async function executeWorkflowPipeline(
  workflow: PdfWorkflow,
  files: File[],
  onProgress?: (progress: WorkflowRunProgress) => void
): Promise<WorkflowRunResult> {
  if (files.length === 0) {
    throw new Error('Select at least one PDF file to run this workflow.');
  }
  if (workflow.steps.length === 0) {
    throw new Error('This workflow has no steps configured.');
  }

  const inspected = [];
  for (let i = 0; i < files.length; i++) {
    inspected.push(await inspectPdfFile(files[i]));
  }

  const totalInputBytes = inspected.reduce((sum, item) => sum + item.size, 0);
  const totalSteps = workflow.steps.length;
  const stepLogs: WorkflowStepLog[] = [];

  const hasMergeFirst = workflow.steps[0].toolId === 'merge';

  // Single document stream (either 1 uploaded file OR multi-file starting with merge)
  const runSingleStream = async (
    initialBytes: Uint8Array,
    initialName: string,
    initialPages: number,
    stepsToRun: WorkflowStep[],
    baseStepOffset: number,
    collectLogs: boolean
  ): Promise<{
    fileName: string;
    mimeType: string;
    bytes: Uint8Array;
    isPdf: boolean;
    pageCount: number;
  }> => {
    let currentBytes = initialBytes;
    let currentName = initialName;
    let currentPages = initialPages;

    for (let i = 0; i < stepsToRun.length; i++) {
      const step = stepsToRun[i];
      const globalIdx = baseStepOffset + i;
      const basePercent = Math.round((globalIdx / totalSteps) * 100);

      onProgress?.({
        stepIndex: globalIdx,
        totalSteps,
        toolId: step.toolId,
        percent: Math.max(5, basePercent),
        detail: `${initialName}`,
      });

      const cfg = step.config;
      switch (cfg.kind) {
        case 'merge': {
          // Handled before stream when step 0; if placed later, single stream passes cleanly
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${currentPages} pages unified`,
            });
          }
          break;
        }

        case 'compress': {
          const item = {
            id: createId(),
            name: currentName,
            size: currentBytes.byteLength,
            pageCount: currentPages,
            bytes: currentBytes,
            thumbnailUrl: null,
            rotation: 0,
          };
          const res = await compressPdfFile(item, cfg.level, (subPct) => {
            onProgress?.({
              stepIndex: globalIdx,
              totalSteps,
              toolId: step.toolId,
              percent: Math.round(((globalIdx + subPct / 100) / totalSteps) * 100),
              detail: `${currentName}`,
            });
          });
          currentBytes = res.bytes;
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${cfg.level} (-${res.savingsPercent}%)`,
            });
          }
          break;
        }

        case 'rotate': {
          currentBytes = await rotateAllPages(currentBytes, cfg.angle);
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${cfg.angle}° across ${currentPages} pages`,
            });
          }
          break;
        }

        case 'watermark': {
          currentBytes = await applyWatermarkToPdf(currentBytes, {
            text: cfg.text,
            opacity: cfg.opacity,
            fontSize: cfg.fontSize,
            angle: cfg.angle,
            colorHex: cfg.colorHex,
          });
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `"${cfg.text}"`,
            });
          }
          break;
        }

        case 'page-numbers': {
          currentBytes = await applyPageNumbersToPdf(currentBytes, {
            position: cfg.position,
            format: cfg.format,
            startFrom: cfg.startFrom,
            fontSize: cfg.fontSize,
          });
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${currentPages} pages numbered`,
            });
          }
          break;
        }

        case 'crop': {
          const m = Math.max(0, cfg.marginPt);
          currentBytes = await applyCropToPdf(currentBytes, {
            top: m,
            right: m,
            bottom: m,
            left: m,
          });
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${m}pt margin trim`,
            });
          }
          break;
        }

        case 'grayscale': {
          currentBytes = await convertPdfToGrayscale(currentBytes, cfg.dpiScale, (subPct) => {
            onProgress?.({
              stepIndex: globalIdx,
              totalSteps,
              toolId: step.toolId,
              percent: Math.round(((globalIdx + subPct / 100) / totalSteps) * 100),
              detail: `${currentName}`,
            });
          });
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${currentPages} pages grayscale`,
            });
          }
          break;
        }

        case 'metadata': {
          currentBytes = await savePdfMetadata(
            currentBytes,
            {
              title: cfg.title,
              author: cfg.author,
              subject: '',
              keywords: '',
            },
            cfg.stripAll
          );
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: cfg.stripAll ? 'Hidden metadata scrubbed' : 'Document properties updated',
            });
          }
          break;
        }

        case 'sign': {
          const sigPng = renderSignaturePngBytes(cfg.signerName, cfg.style);
          const normWidth = 0.26;
          const normHeight = 0.075;
          const normX =
            cfg.position === 'bottom-left'
              ? 0.08
              : cfg.position === 'bottom-center'
                ? 0.37
                : 0.66;
          const normY = 0.86;

          const targetPages =
            cfg.pages === 'first'
              ? [1]
              : cfg.pages === 'last'
                ? [currentPages]
                : Array.from({ length: currentPages }, (_, idx) => idx + 1);

          for (const pNum of targetPages) {
            currentBytes = await stampSignatureOnPdf(currentBytes, {
              pageNumber: pNum,
              signaturePngBytes: sigPng,
              normX,
              normY,
              normWidth,
              normHeight,
            });
          }
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `Signed by ${cfg.signerName} (${targetPages.length} ${
                targetPages.length === 1 ? 'page' : 'pages'
              })`,
            });
          }
          break;
        }

        case 'split': {
          const splitOutputs = await splitPdfByFixedInterval(
            currentBytes,
            currentName,
            cfg.interval
          );
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${splitOutputs.length} PDF files (${cfg.interval}p each)`,
            });
          }
          if (splitOutputs.length === 1) {
            currentBytes = splitOutputs[0].bytes;
            currentPages = splitOutputs[0].pageCount;
            currentName = splitOutputs[0].name;
          } else {
            const zipBytes = await buildZipArchive(
              splitOutputs.map((o) => ({ name: o.name, bytes: o.bytes }))
            );
            return {
              fileName: `${stripPdfExtension(currentName)}_split.zip`,
              mimeType: 'application/zip',
              bytes: zipBytes,
              isPdf: false,
              pageCount: currentPages,
            };
          }
          break;
        }

        case 'pdf-to-jpg': {
          const imgs = await convertPdfToImages(
            currentBytes,
            currentName,
            cfg.dpiScale,
            (p, tot) => {
              onProgress?.({
                stepIndex: globalIdx,
                totalSteps,
                toolId: step.toolId,
                percent: Math.round(((globalIdx + p / Math.max(1, tot)) / totalSteps) * 100),
                detail: `${currentName}`,
              });
            }
          );
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${imgs.length} JPG images`,
            });
          }
          if (imgs.length === 1) {
            return {
              fileName: imgs[0].name,
              mimeType: 'image/jpeg',
              bytes: imgs[0].bytes,
              isPdf: false,
              pageCount: 1,
            };
          }
          const zipBytes = await buildZipArchive(
            imgs.map((img) => ({ name: img.name, bytes: img.bytes }))
          );
          return {
            fileName: `${stripPdfExtension(currentName)}_images.zip`,
            mimeType: 'application/zip',
            bytes: zipBytes,
            isPdf: false,
            pageCount: imgs.length,
          };
        }

        case 'pdf-to-markdown': {
          const mdRes = await extractPdfToMarkdown(currentBytes, currentName, (p, tot) => {
            onProgress?.({
              stepIndex: globalIdx,
              totalSteps,
              toolId: step.toolId,
              percent: Math.round(((globalIdx + p / Math.max(1, tot)) / totalSteps) * 100),
              detail: `${currentName}`,
            });
          });
          if (collectLogs) {
            stepLogs.push({
              stepId: step.id,
              toolId: step.toolId,
              summary: `${mdRes.wordCount} words extracted`,
            });
          }
          const encoded = new TextEncoder().encode(mdRes.markdown);
          return {
            fileName: `${stripPdfExtension(currentName)}.md`,
            mimeType: 'text/markdown',
            bytes: encoded,
            isPdf: false,
            pageCount: mdRes.pageCount,
          };
        }
      }
    }

    const baseOut = stripPdfExtension(currentName);
    return {
      fileName: `${baseOut}_workflow.pdf`,
      mimeType: 'application/pdf',
      bytes: currentBytes,
      isPdf: true,
      pageCount: currentPages,
    };
  };

  // Multi-file WITH merge as step 1
  if (hasMergeFirst) {
    onProgress?.({
      stepIndex: 0,
      totalSteps,
      toolId: 'merge',
      percent: 8,
      detail: `${inspected.length} PDF files`,
    });

    let startBytes: Uint8Array;
    const totalPages = inspected.reduce((s, item) => s + item.pageCount, 0);
    if (inspected.length >= 2) {
      startBytes = await mergePdfs(inspected);
      stepLogs.push({
        stepId: workflow.steps[0].id,
        toolId: 'merge',
        summary: `Merged ${inspected.length} PDFs (${totalPages} pages)`,
      });
    } else {
      startBytes = inspected[0].bytes;
      stepLogs.push({
        stepId: workflow.steps[0].id,
        toolId: 'merge',
        summary: `Single PDF (${totalPages} pages)`,
      });
    }

    const firstBase = stripPdfExtension(inspected[0].name);
    const mergedName =
      inspected.length >= 2 ? `${firstBase}_merged.pdf` : inspected[0].name;

    const out = await runSingleStream(
      startBytes,
      mergedName,
      totalPages,
      workflow.steps.slice(1),
      1,
      true
    );

    onProgress?.({
      stepIndex: totalSteps - 1,
      totalSteps,
      toolId: workflow.steps[totalSteps - 1].toolId,
      percent: 100,
      detail: out.fileName,
    });

    return {
      ...out,
      inputBytes: totalInputBytes,
      outputBytes: out.bytes.byteLength,
      processedFilesCount: inspected.length,
      stepLogs,
    };
  }

  // Single file WITHOUT merge first
  if (inspected.length === 1) {
    const out = await runSingleStream(
      inspected[0].bytes,
      inspected[0].name,
      inspected[0].pageCount,
      workflow.steps,
      0,
      true
    );

    onProgress?.({
      stepIndex: totalSteps - 1,
      totalSteps,
      toolId: workflow.steps[totalSteps - 1].toolId,
      percent: 100,
      detail: out.fileName,
    });

    return {
      ...out,
      inputBytes: totalInputBytes,
      outputBytes: out.bytes.byteLength,
      processedFilesCount: 1,
      stepLogs,
    };
  }

  // Multiple files WITHOUT merge first -> Batch process every PDF and bundle into ZIP
  const batchOutputs: { name: string; bytes: Uint8Array }[] = [];
  let totalPagesProcessed = 0;

  for (let fIdx = 0; fIdx < inspected.length; fIdx++) {
    const item = inspected[fIdx];
    const out = await runSingleStream(
      item.bytes,
      item.name,
      item.pageCount,
      workflow.steps,
      0,
      fIdx === 0
    );
    totalPagesProcessed += out.pageCount;
    batchOutputs.push({ name: out.fileName, bytes: out.bytes });
  }

  const zipBytes = await buildZipArchive(batchOutputs);
  onProgress?.({
    stepIndex: totalSteps - 1,
    totalSteps,
    toolId: workflow.steps[totalSteps - 1].toolId,
    percent: 100,
    detail: `${inspected.length} files packaged`,
  });

  return {
    fileName: `${workflow.name.toLowerCase().replace(/[^a-z0-9]+/g, '_') || 'workflow'}_batch.zip`,
    mimeType: 'application/zip',
    bytes: zipBytes,
    isPdf: false,
    inputBytes: totalInputBytes,
    outputBytes: zipBytes.byteLength,
    pageCount: totalPagesProcessed,
    processedFilesCount: inspected.length,
    stepLogs,
  };
}
