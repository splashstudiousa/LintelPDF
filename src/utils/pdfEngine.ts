import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import JSZip from 'jszip';
import {
  CompressionLevel,
  CompressionResult,
  DetectedFormField,
  ImageOutputFile,
  PageThumbnail,
  PdfEditAnnotation,
  PdfFileItem,
  PdfFormFieldDraft,
  PdfMetadataValues,
  RedactionBox,
  ScanFilterMode,
  ScanPageItem,
  SplitOutputFile,
  SplitRangeItem,
} from '../types/pdf';
import { createId, stripPdfExtension } from './format';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

async function renderPageToDataUrl(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNum: number,
  targetWidth = 240
): Promise<string> {
  const page = await pdfDoc.getPage(pageNum);
  const baseViewport = page.getViewport({ scale: 1 });
  const scale = targetWidth / baseViewport.width;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return '';
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({
    canvasContext: ctx,
    viewport,
    canvas,
  }).promise;

  return canvas.toDataURL('image/jpeg', 0.84);
}

export async function inspectPdfFile(file: File): Promise<PdfFileItem> {
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);

  let pageCount = 0;
  try {
    const pdfLibDoc = await PDFDocument.load(bytes, { ignoreEncryption: false });
    pageCount = pdfLibDoc.getPageCount();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.toLowerCase().includes('encrypt')) {
      throw new Error(`"${file.name}" is password-protected. Please unlock it before processing.`);
    }
    throw new Error(`"${file.name}" could not be read as a valid PDF file.`);
  }

  let thumbnailUrl: string | null = null;
  try {
    const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
    const pdfDoc = await loadingTask.promise;
    thumbnailUrl = await renderPageToDataUrl(pdfDoc, 1, 220);
    await loadingTask.destroy();
  } catch {
    thumbnailUrl = null;
  }

  return {
    id: createId(),
    name: file.name,
    size: file.size,
    pageCount,
    bytes,
    thumbnailUrl,
    rotation: 0,
  };
}

export async function renderSplitThumbnails(
  bytes: Uint8Array,
  maxPagesToRender = 48,
  onProgress?: (loaded: number, total: number) => void
): Promise<PageThumbnail[]> {
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const total = Math.min(pdfDoc.numPages, maxPagesToRender);
  const thumbnails: PageThumbnail[] = [];

  for (let i = 1; i <= total; i++) {
    const thumbnailUrl = await renderPageToDataUrl(pdfDoc, i, 200);
    thumbnails.push({ pageNumber: i, thumbnailUrl });
    onProgress?.(i, total);
  }

  await loadingTask.destroy();
  return thumbnails;
}

export async function mergePdfs(items: PdfFileItem[]): Promise<Uint8Array> {
  if (items.length < 2) {
    throw new Error('Add at least two PDF files to merge.');
  }

  const mergedPdf = await PDFDocument.create();

  for (const item of items) {
    const srcDoc = await PDFDocument.load(item.bytes);
    const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
    for (const page of copiedPages) {
      if (item.rotation !== 0) {
        const currentAngle = page.getRotation().angle;
        page.setRotation(degrees((currentAngle + item.rotation) % 360));
      }
      mergedPdf.addPage(page);
    }
  }

  return await mergedPdf.save({ useObjectStreams: true });
}

export async function splitPdfByRanges(
  bytes: Uint8Array,
  originalName: string,
  ranges: SplitRangeItem[],
  mergeRangesIntoOne: boolean
): Promise<SplitOutputFile[]> {
  const srcDoc = await PDFDocument.load(bytes);
  const totalPages = srcDoc.getPageCount();
  const base = stripPdfExtension(originalName);

  const normalizedRanges = ranges
    .map((r) => ({
      from: Math.max(1, Math.min(r.from, totalPages)),
      to: Math.min(totalPages, Math.max(r.from, r.to)),
    }))
    .filter((r) => r.from <= r.to);

  if (normalizedRanges.length === 0) {
    throw new Error('Specify at least one valid page range.');
  }

  if (mergeRangesIntoOne) {
    const outDoc = await PDFDocument.create();
    const indices: number[] = [];
    for (const r of normalizedRanges) {
      for (let p = r.from; p <= r.to; p++) {
        indices.push(p - 1);
      }
    }
    const pages = await outDoc.copyPages(srcDoc, indices);
    pages.forEach((p) => outDoc.addPage(p));
    const saved = await outDoc.save({ useObjectStreams: true });
    const label = normalizedRanges
      .map((r) => (r.from === r.to ? `${r.from}` : `${r.from}-${r.to}`))
      .join(', ');
    return [
      {
        id: createId(),
        name: `${base}_merged_ranges.pdf`,
        bytes: saved,
        pageCount: indices.length,
        pageLabel: `Pages ${label}`,
      },
    ];
  }

  const outputs: SplitOutputFile[] = [];
  for (let idx = 0; idx < normalizedRanges.length; idx++) {
    const r = normalizedRanges[idx];
    const outDoc = await PDFDocument.create();
    const indices: number[] = [];
    for (let p = r.from; p <= r.to; p++) {
      indices.push(p - 1);
    }
    const pages = await outDoc.copyPages(srcDoc, indices);
    pages.forEach((p) => outDoc.addPage(p));
    const saved = await outDoc.save({ useObjectStreams: true });
    const rangeTag = r.from === r.to ? `page_${r.from}` : `pages_${r.from}-${r.to}`;
    outputs.push({
      id: createId(),
      name: `${base}_${rangeTag}.pdf`,
      bytes: saved,
      pageCount: indices.length,
      pageLabel: r.from === r.to ? `Page ${r.from}` : `Pages ${r.from}–${r.to}`,
    });
  }

  return outputs;
}

export async function splitPdfByFixedInterval(
  bytes: Uint8Array,
  originalName: string,
  interval: number
): Promise<SplitOutputFile[]> {
  const srcDoc = await PDFDocument.load(bytes);
  const totalPages = srcDoc.getPageCount();
  const safeInterval = Math.max(1, Math.min(interval, totalPages));
  const ranges: SplitRangeItem[] = [];

  for (let start = 1; start <= totalPages; start += safeInterval) {
    const end = Math.min(totalPages, start + safeInterval - 1);
    ranges.push({ id: createId(), from: start, to: end });
  }

  return splitPdfByRanges(bytes, originalName, ranges, false);
}

export async function splitPdfSelectedPages(
  bytes: Uint8Array,
  originalName: string,
  selectedPages: number[],
  mergeIntoSinglePdf: boolean
): Promise<SplitOutputFile[]> {
  const srcDoc = await PDFDocument.load(bytes);
  const totalPages = srcDoc.getPageCount();
  const validPages = Array.from(new Set(selectedPages))
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);

  if (validPages.length === 0) {
    throw new Error('Select at least one page to extract.');
  }

  const base = stripPdfExtension(originalName);

  if (mergeIntoSinglePdf) {
    const outDoc = await PDFDocument.create();
    const pages = await outDoc.copyPages(
      srcDoc,
      validPages.map((p) => p - 1)
    );
    pages.forEach((p) => outDoc.addPage(p));
    const saved = await outDoc.save({ useObjectStreams: true });
    return [
      {
        id: createId(),
        name: `${base}_extracted_${validPages.length}_pages.pdf`,
        bytes: saved,
        pageCount: validPages.length,
        pageLabel: `${validPages.length} extracted ${validPages.length === 1 ? 'page' : 'pages'}`,
      },
    ];
  }

  const outputs: SplitOutputFile[] = [];
  for (const pageNum of validPages) {
    const outDoc = await PDFDocument.create();
    const [copied] = await outDoc.copyPages(srcDoc, [pageNum - 1]);
    outDoc.addPage(copied);
    const saved = await outDoc.save({ useObjectStreams: true });
    outputs.push({
      id: createId(),
      name: `${base}_page_${pageNum}.pdf`,
      bytes: saved,
      pageCount: 1,
      pageLabel: `Page ${pageNum}`,
    });
  }

  return outputs;
}

export async function buildZipArchive(
  files: { name: string; bytes: Uint8Array }[]
): Promise<Uint8Array> {
  const zip = new JSZip();
  for (const file of files) {
    zip.file(file.name, file.bytes);
  }
  return await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
}

export async function compressPdfFile(
  file: PdfFileItem,
  level: CompressionLevel,
  onProgress?: (percent: number) => void
): Promise<CompressionResult> {
  const baseName = stripPdfExtension(file.name);
  const outName = `${baseName}_compressed.pdf`;
  onProgress?.(5);

  const srcDoc = await PDFDocument.load(file.bytes);
  const cleanDoc = await PDFDocument.create();
  const copiedPages = await cleanDoc.copyPages(srcDoc, srcDoc.getPageIndices());
  copiedPages.forEach((p) => cleanDoc.addPage(p));
  const losslessBytes = await cleanDoc.save({
    useObjectStreams: true,
    addDefaultPage: false,
    objectsPerTick: 60,
  });

  if (level === 'lossless') {
    onProgress?.(100);
    const finalBytes = losslessBytes.byteLength < file.size ? losslessBytes : file.bytes;
    const savingsPercent = Math.max(
      0,
      Math.round(((file.size - finalBytes.byteLength) / file.size) * 100)
    );
    return {
      originalSize: file.size,
      compressedSize: finalBytes.byteLength,
      savingsPercent,
      bytes: finalBytes,
      fileName: outName,
      pageCount: file.pageCount,
      level,
    };
  }

  const dpiScale = level === 'extreme' ? 1.15 : 1.65;
  const jpegQuality = level === 'extreme' ? 0.45 : 0.72;

  const loadingTask = pdfjsLib.getDocument({ data: file.bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;

  const compressedDoc = await PDFDocument.create();

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdfDoc.getPage(i);
    const originalViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale: dpiScale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(renderViewport.width));
    canvas.height = Math.max(1, Math.floor(renderViewport.height));
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      await page.render({
        canvasContext: ctx,
        viewport: renderViewport,
        canvas,
      }).promise;

      const dataUrl = canvas.toDataURL('image/jpeg', jpegQuality);
      const base64Data = dataUrl.split(',')[1];
      const binaryString = atob(base64Data);
      const jpgBytes = new Uint8Array(binaryString.length);
      for (let b = 0; b < binaryString.length; b++) {
        jpgBytes[b] = binaryString.charCodeAt(b);
      }

      const embeddedJpg = await compressedDoc.embedJpg(jpgBytes);
      const outPage = compressedDoc.addPage([originalViewport.width, originalViewport.height]);
      outPage.drawImage(embeddedJpg, {
        x: 0,
        y: 0,
        width: originalViewport.width,
        height: originalViewport.height,
      });
    }

    onProgress?.(Math.min(95, Math.round(10 + (i / totalPages) * 85)));
  }

  await loadingTask.destroy();

  const rasterBytes = await compressedDoc.save({ useObjectStreams: true });
  onProgress?.(100);

  let finalBytes = rasterBytes;
  let usedFallbackLossless = false;
  if (rasterBytes.byteLength >= file.size && losslessBytes.byteLength < rasterBytes.byteLength) {
    finalBytes = losslessBytes.byteLength < file.size ? losslessBytes : file.bytes;
    usedFallbackLossless = true;
  }

  const savingsPercent = Math.max(
    0,
    Math.round(((file.size - finalBytes.byteLength) / file.size) * 100)
  );

  return {
    originalSize: file.size,
    compressedSize: finalBytes.byteLength,
    savingsPercent,
    bytes: finalBytes,
    fileName: outName,
    pageCount: file.pageCount,
    level,
    usedFallbackLossless,
  };
}

export async function organizeAndSavePdf(
  bytes: Uint8Array,
  pagePlan: { pageNumber: number; rotation: number }[]
): Promise<Uint8Array> {
  if (pagePlan.length === 0) {
    throw new Error('Keep at least one page in the document.');
  }

  const srcDoc = await PDFDocument.load(bytes);
  const outDoc = await PDFDocument.create();

  for (const item of pagePlan) {
    const [copied] = await outDoc.copyPages(srcDoc, [item.pageNumber - 1]);
    if (item.rotation !== 0) {
      const baseAngle = copied.getRotation().angle;
      copied.setRotation(degrees((baseAngle + item.rotation) % 360));
    }
    outDoc.addPage(copied);
  }

  return await outDoc.save({ useObjectStreams: true });
}

export async function convertPdfToImages(
  bytes: Uint8Array,
  originalName: string,
  dpiScale = 2.0,
  onProgress?: (page: number, total: number) => void
): Promise<ImageOutputFile[]> {
  const base = stripPdfExtension(originalName);
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const total = pdfDoc.numPages;
  const outputs: ImageOutputFile[] = [];

  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i);
    const viewport = page.getViewport({ scale: dpiScale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(viewport.width));
    canvas.height = Math.max(1, Math.floor(viewport.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const base64Data = dataUrl.split(',')[1];
      const binaryString = atob(base64Data);
      const jpgBytes = new Uint8Array(binaryString.length);
      for (let b = 0; b < binaryString.length; b++) {
        jpgBytes[b] = binaryString.charCodeAt(b);
      }

      outputs.push({
        id: createId(),
        name: `${base}_page_${String(i).padStart(2, '0')}.jpg`,
        pageNumber: i,
        dataUrl,
        bytes: jpgBytes,
      });
    }
    onProgress?.(i, total);
  }

  await loadingTask.destroy();
  return outputs;
}

export async function convertImagesToPdf(
  files: File[],
  options: {
    pageSize: 'a4' | 'letter' | 'fit';
    orientation: 'portrait' | 'landscape';
    margin: number;
  }
): Promise<Uint8Array> {
  if (files.length === 0) {
    throw new Error('Select at least one JPG or PNG image.');
  }

  const pdfDoc = await PDFDocument.create();

  for (const file of files) {
    const rawBytes = new Uint8Array(await file.arrayBuffer());
    const isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
    const embedded = isPng ? await pdfDoc.embedPng(rawBytes) : await pdfDoc.embedJpg(rawBytes);

    let pageWidth = embedded.width;
    let pageHeight = embedded.height;

    if (options.pageSize === 'a4') {
      pageWidth = options.orientation === 'portrait' ? 595.28 : 841.89;
      pageHeight = options.orientation === 'portrait' ? 841.89 : 595.28;
    } else if (options.pageSize === 'letter') {
      pageWidth = options.orientation === 'portrait' ? 612 : 792;
      pageHeight = options.orientation === 'portrait' ? 792 : 612;
    } else {
      pageWidth = embedded.width + options.margin * 2;
      pageHeight = embedded.height + options.margin * 2;
    }

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    const availW = Math.max(10, pageWidth - options.margin * 2);
    const availH = Math.max(10, pageHeight - options.margin * 2);
    const scale = Math.min(availW / embedded.width, availH / embedded.height);
    const drawW = embedded.width * scale;
    const drawH = embedded.height * scale;

    page.drawImage(embedded, {
      x: (pageWidth - drawW) / 2,
      y: (pageHeight - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

export async function applyWatermarkToPdf(
  bytes: Uint8Array,
  options: {
    text: string;
    opacity: number;
    fontSize: number;
    angle: number;
    colorHex: string;
  }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();

  const hex = options.colorHex.replace('#', '');
  const r = parseInt(hex.slice(0, 2) || 'E5', 16) / 255;
  const g = parseInt(hex.slice(2, 4) || '32', 16) / 255;
  const b = parseInt(hex.slice(4, 6) || '2D', 16) / 255;

  const text = options.text.trim() || 'CONFIDENTIAL';
  const textWidth = font.widthOfTextAtSize(text, options.fontSize);

  for (const page of pages) {
    const { width, height } = page.getSize();
    const rad = (options.angle * Math.PI) / 180;
    const x = width / 2 - (textWidth / 2) * Math.cos(rad);
    const y = height / 2 - (textWidth / 2) * Math.sin(rad);

    page.drawText(text, {
      x,
      y,
      size: options.fontSize,
      font,
      color: rgb(r, g, b),
      opacity: options.opacity,
      rotate: degrees(options.angle),
    });
  }

  return await doc.save({ useObjectStreams: true });
}

export async function applyPageNumbersToPdf(
  bytes: Uint8Array,
  options: {
    position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right';
    format: 'number' | 'page-of-total';
    startFrom: number;
    fontSize: number;
  }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const total = pages.length;

  pages.forEach((page, index) => {
    const { width, height } = page.getSize();
    const displayNum = options.startFrom + index;
    const label =
      options.format === 'page-of-total'
        ? `Page ${displayNum} of ${options.startFrom + total - 1}`
        : `${displayNum}`;
    const textWidth = font.widthOfTextAtSize(label, options.fontSize);
    const margin = 28;

    let x = (width - textWidth) / 2;
    let y = margin;

    if (options.position.includes('right')) x = width - textWidth - margin;
    if (options.position.includes('left')) x = margin;
    if (options.position.includes('top')) y = height - margin - options.fontSize;

    page.drawText(label, {
      x,
      y,
      size: options.fontSize,
      font,
      color: rgb(0.22, 0.25, 0.3),
    });
  });

  return await doc.save({ useObjectStreams: true });
}

export async function applyCropToPdf(
  bytes: Uint8Array,
  marginsPt: { top: number; right: number; bottom: number; left: number }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const pages = doc.getPages();

  for (const page of pages) {
    const { width, height } = page.getSize();
    const newWidth = Math.max(36, width - marginsPt.left - marginsPt.right);
    const newHeight = Math.max(36, height - marginsPt.top - marginsPt.bottom);
    page.setCropBox(marginsPt.left, marginsPt.bottom, newWidth, newHeight);
    page.setMediaBox(marginsPt.left, marginsPt.bottom, newWidth, newHeight);
  }

  return await doc.save({ useObjectStreams: true });
}

export async function readPdfMetadata(bytes: Uint8Array): Promise<PdfMetadataValues> {
  const doc = await PDFDocument.load(bytes);
  return {
    title: doc.getTitle() ?? '',
    author: doc.getAuthor() ?? '',
    subject: doc.getSubject() ?? '',
    keywords: doc.getKeywords() ?? '',
  };
}

export async function savePdfMetadata(
  bytes: Uint8Array,
  values: PdfMetadataValues,
  stripAll: boolean
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  if (stripAll) {
    doc.setTitle('');
    doc.setAuthor('');
    doc.setSubject('');
    doc.setKeywords([]);
    doc.setCreator('');
    doc.setProducer('');
  } else {
    doc.setTitle(values.title.trim());
    doc.setAuthor(values.author.trim());
    doc.setSubject(values.subject.trim());
    const kw = values.keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);
    doc.setKeywords(kw);
  }

  return await doc.save({ useObjectStreams: true });
}

export async function renderSinglePagePreview(
  bytes: Uint8Array,
  pageNumber: number,
  targetWidth = 680
): Promise<{ dataUrl: string; width: number; height: number; totalPages: number }> {
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const totalPages = pdfDoc.numPages;
  const safePage = Math.max(1, Math.min(pageNumber, totalPages));
  const page = await pdfDoc.getPage(safePage);
  const baseViewport = page.getViewport({ scale: 1 });
  const scale = targetWidth / baseViewport.width;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport, canvas }).promise;
  }

  const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
  await loadingTask.destroy();
  return {
    dataUrl,
    width: canvas.width,
    height: canvas.height,
    totalPages,
  };
}

export async function stampSignatureOnPdf(
  bytes: Uint8Array,
  options: {
    pageNumber: number;
    signaturePngBytes: Uint8Array;
    /** Normalized 0..1 position from top-left of page */
    normX: number;
    normY: number;
    normWidth: number;
    normHeight: number;
  }
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes);
  const pages = doc.getPages();
  const targetIdx = Math.max(0, Math.min(options.pageNumber - 1, pages.length - 1));
  const page = pages[targetIdx];
  const { width, height } = page.getSize();

  const embeddedSig = await doc.embedPng(options.signaturePngBytes);
  const drawW = width * options.normWidth;
  const drawH = height * options.normHeight;
  const drawX = width * options.normX;
  const drawY = height - height * options.normY - drawH;

  page.drawImage(embeddedSig, {
    x: drawX,
    y: drawY,
    width: drawW,
    height: drawH,
  });

  return await doc.save({ useObjectStreams: true });
}

export async function extractPdfToMarkdown(
  bytes: Uint8Array,
  fileName: string,
  onProgress?: (page: number, total: number) => void
): Promise<{ markdown: string; plainText: string; wordCount: number; pageCount: number }> {
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const total = pdfDoc.numPages;

  const mdSections: string[] = [`# ${stripPdfExtension(fileName)}\n`];
  const plainSections: string[] = [];

  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i);
    const content = await page.getTextContent();
    type TextRun = { str: string; y: number; x: number; h: number };
    const runs: TextRun[] = [];

    for (const item of content.items) {
      if ('str' in item && item.str.trim().length > 0) {
        const tx = item.transform;
        const h = Math.abs(tx[3]) || Math.abs(tx[0]) || 12;
        runs.push({ str: item.str, x: tx[4], y: tx[5], h });
      }
    }

    // Estimate median body font height
    const sortedHeights = runs.map((r) => r.h).sort((a, b) => a - b);
    const medianH =
      sortedHeights.length > 0 ? sortedHeights[Math.floor(sortedHeights.length / 2)] : 12;

    // Group into lines by approximate Y
    const lines: { y: number; text: string; maxH: number }[] = [];
    for (const run of runs) {
      const existing = lines.find((l) => Math.abs(l.y - run.y) < Math.max(4, run.h * 0.45));
      if (existing) {
        existing.text = `${existing.text} ${run.str}`.replace(/\s+/g, ' ').trim();
        existing.maxH = Math.max(existing.maxH, run.h);
      } else {
        lines.push({ y: run.y, text: run.str.trim(), maxH: run.h });
      }
    }

    lines.sort((a, b) => b.y - a.y);

    if (total > 1) {
      mdSections.push(`\n---\n\n<!-- Page ${i} -->\n`);
    }

    const pagePlainLines: string[] = [];
    for (const line of lines) {
      pagePlainLines.push(line.text);
      if (line.maxH >= medianH * 1.45 && line.text.length < 120) {
        mdSections.push(`## ${line.text}\n`);
      } else if (line.maxH >= medianH * 1.2 && line.text.length < 120) {
        mdSections.push(`### ${line.text}\n`);
      } else {
        mdSections.push(`${line.text}\n`);
      }
    }

    plainSections.push(pagePlainLines.join('\n'));
    onProgress?.(i, total);
  }

  await loadingTask.destroy();

  const markdown = mdSections.join('\n').replace(/\n{3,}/g, '\n\n').trim();
  const plainText = plainSections.join('\n\n').trim();
  const wordCount = plainText ? plainText.split(/\s+/).filter(Boolean).length : 0;

  return { markdown, plainText, wordCount, pageCount: total };
}

export async function redactAndFlattenPdf(
  bytes: Uint8Array,
  redactions: RedactionBox[],
  onProgress?: (page: number, total: number) => void
): Promise<Uint8Array> {
  if (redactions.length === 0) {
    throw new Error('Draw at least one redaction box before applying.');
  }

  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const total = pdfDoc.numPages;

  const outDoc = await PDFDocument.create();
  const renderScale = 2.0;

  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i);
    const origViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale: renderScale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(renderViewport.width));
    canvas.height = Math.max(1, Math.floor(renderViewport.height));
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: renderViewport, canvas }).promise;

      const pageRedactions = redactions.filter((r) => r.pageNumber === i);
      ctx.fillStyle = '#000000';
      for (const box of pageRedactions) {
        ctx.fillRect(
          box.x * canvas.width,
          box.y * canvas.height,
          box.width * canvas.width,
          box.height * canvas.height
        );
      }

      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const base64 = dataUrl.split(',')[1];
      const bin = atob(base64);
      const jpgBytes = new Uint8Array(bin.length);
      for (let b = 0; b < bin.length; b++) jpgBytes[b] = bin.charCodeAt(b);

      const jpg = await outDoc.embedJpg(jpgBytes);
      const outPage = outDoc.addPage([origViewport.width, origViewport.height]);
      outPage.drawImage(jpg, {
        x: 0,
        y: 0,
        width: origViewport.width,
        height: origViewport.height,
      });
    }

    onProgress?.(i, total);
  }

  await loadingTask.destroy();
  return await outDoc.save({ useObjectStreams: true });
}

export async function comparePdfPages(
  bytesA: Uint8Array,
  bytesB: Uint8Array,
  pageNumber: number,
  targetWidth = 540
): Promise<{
  imgA: string | null;
  imgB: string | null;
  imgDiff: string | null;
  diffPercent: number;
  totalPagesA: number;
  totalPagesB: number;
}> {
  const taskA = pdfjsLib.getDocument({ data: bytesA.slice() });
  const taskB = pdfjsLib.getDocument({ data: bytesB.slice() });
  const [docA, docB] = await Promise.all([taskA.promise, taskB.promise]);

  const totalPagesA = docA.numPages;
  const totalPagesB = docB.numPages;

  const renderCanvas = async (doc: pdfjsLib.PDFDocumentProxy, pNum: number) => {
    if (pNum > doc.numPages) return null;
    const page = await doc.getPage(pNum);
    const baseVp = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: targetWidth / baseVp.width });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(vp.width));
    canvas.height = Math.max(1, Math.floor(vp.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp, canvas }).promise;
    }
    return canvas;
  };

  const [canvasA, canvasB] = await Promise.all([
    renderCanvas(docA, pageNumber),
    renderCanvas(docB, pageNumber),
  ]);

  const imgA = canvasA ? canvasA.toDataURL('image/jpeg', 0.88) : null;
  const imgB = canvasB ? canvasB.toDataURL('image/jpeg', 0.88) : null;

  let imgDiff: string | null = null;
  let diffPercent = 0;

  if (canvasA && canvasB) {
    const w = Math.max(canvasA.width, canvasB.width);
    const h = Math.max(canvasA.height, canvasB.height);
    const normA = document.createElement('canvas');
    const normB = document.createElement('canvas');
    const diffCanvas = document.createElement('canvas');
    normA.width = normB.width = diffCanvas.width = w;
    normA.height = normB.height = diffCanvas.height = h;

    const ctxA = normA.getContext('2d')!;
    const ctxB = normB.getContext('2d')!;
    const ctxDiff = diffCanvas.getContext('2d')!;

    ctxA.fillStyle = '#FFFFFF';
    ctxA.fillRect(0, 0, w, h);
    ctxA.drawImage(canvasA, 0, 0);

    ctxB.fillStyle = '#FFFFFF';
    ctxB.fillRect(0, 0, w, h);
    ctxB.drawImage(canvasB, 0, 0);

    const dataA = ctxA.getImageData(0, 0, w, h).data;
    const dataB = ctxB.getImageData(0, 0, w, h).data;
    const outImg = ctxDiff.createImageData(w, h);
    const out = outImg.data;

    let changedPixels = 0;
    const totalPixels = w * h;

    for (let idx = 0; idx < dataA.length; idx += 4) {
      const dr = Math.abs(dataA[idx] - dataB[idx]);
      const dg = Math.abs(dataA[idx + 1] - dataB[idx + 1]);
      const db = Math.abs(dataA[idx + 2] - dataB[idx + 2]);

      if (dr + dg + db > 42) {
        changedPixels++;
        out[idx] = 229; // #E5322D highlight
        out[idx + 1] = 50;
        out[idx + 2] = 45;
        out[idx + 3] = 255;
      } else {
        // Soft desaturated ghost of page B
        const lum = Math.round(0.299 * dataB[idx] + 0.587 * dataB[idx + 1] + 0.114 * dataB[idx + 2]);
        const soft = Math.min(255, Math.round(lum * 0.35 + 165));
        out[idx] = soft;
        out[idx + 1] = soft;
        out[idx + 2] = soft;
        out[idx + 3] = 255;
      }
    }

    ctxDiff.putImageData(outImg, 0, 0);
    imgDiff = diffCanvas.toDataURL('image/jpeg', 0.9);
    diffPercent = Math.round((changedPixels / totalPixels) * 1000) / 10;
  }

  await Promise.all([taskA.destroy(), taskB.destroy()]);

  return { imgA, imgB, imgDiff, diffPercent, totalPagesA, totalPagesB };
}

export async function convertPdfToGrayscale(
  bytes: Uint8Array,
  dpiScale = 1.65,
  onProgress?: (percent: number) => void
): Promise<Uint8Array> {
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const total = pdfDoc.numPages;
  const outDoc = await PDFDocument.create();

  for (let i = 1; i <= total; i++) {
    const page = await pdfDoc.getPage(i);
    const origVp = page.getViewport({ scale: 1 });
    const renderVp = page.getViewport({ scale: dpiScale });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.floor(renderVp.width));
    canvas.height = Math.max(1, Math.floor(renderVp.height));
    const ctx = canvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: renderVp, canvas }).promise;

      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      for (let p = 0; p < d.length; p += 4) {
        const lum = Math.round(0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2]);
        d[p] = lum;
        d[p + 1] = lum;
        d[p + 2] = lum;
      }
      ctx.putImageData(imgData, 0, 0);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      const base64 = dataUrl.split(',')[1];
      const bin = atob(base64);
      const jpgBytes = new Uint8Array(bin.length);
      for (let b = 0; b < bin.length; b++) jpgBytes[b] = bin.charCodeAt(b);

      const jpg = await outDoc.embedJpg(jpgBytes);
      const outPage = outDoc.addPage([origVp.width, origVp.height]);
      outPage.drawImage(jpg, {
        x: 0,
        y: 0,
        width: origVp.width,
        height: origVp.height,
      });
    }

    onProgress?.(Math.round((i / total) * 100));
  }

  await loadingTask.destroy();
  return await outDoc.save({ useObjectStreams: true });
}

function hexToPdfRgb(hex: string) {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return rgb(0.1, 0.1, 0.1);
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(Number.isFinite(r) ? r : 0.1, Number.isFinite(g) ? g : 0.1, Number.isFinite(b) ? b : 0.1);
}

export async function applyEditAnnotationsToPdf(
  bytes: Uint8Array,
  annotations: PdfEditAnnotation[]
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(bytes);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const pages = pdfDoc.getPages();

  for (const ann of annotations) {
    const page = pages[ann.pageNumber - 1];
    if (!page) continue;
    const { width, height } = page.getSize();

    if (ann.type === 'text') {
      const xPos = ann.x * width;
      const yPos = height - ann.y * height - ann.fontSize * 0.85;
      page.drawText(ann.text, {
        x: Math.max(8, Math.min(width - 20, xPos)),
        y: Math.max(8, Math.min(height - 12, yPos)),
        size: ann.fontSize,
        font,
        color: hexToPdfRgb(ann.colorHex),
      });
    } else if (ann.type === 'box' || ann.type === 'highlight') {
      const boxW = Math.max(4, ann.width * width);
      const boxH = Math.max(4, ann.height * height);
      const xPos = ann.x * width;
      const yPos = height - (ann.y + ann.height) * height;
      const color = hexToPdfRgb(ann.colorHex);
      if (ann.type === 'highlight') {
        page.drawRectangle({
          x: xPos,
          y: yPos,
          width: boxW,
          height: boxH,
          color,
          opacity: 0.32,
        });
      } else {
        page.drawRectangle({
          x: xPos,
          y: yPos,
          width: boxW,
          height: boxH,
          borderColor: color,
          borderWidth: 2,
        });
      }
    } else if (ann.type === 'draw' && ann.points.length > 1) {
      const color = hexToPdfRgb(ann.colorHex);
      for (let i = 1; i < ann.points.length; i++) {
        const prev = ann.points[i - 1];
        const curr = ann.points[i];
        page.drawLine({
          start: { x: prev.x * width, y: height - prev.y * height },
          end: { x: curr.x * width, y: height - curr.y * height },
          thickness: ann.strokeWidth,
          color,
          opacity: 0.95,
        });
      }
    } else if (ann.type === 'image') {
      const base64 = ann.dataUrl.split(',')[1];
      if (!base64) continue;
      const bin = atob(base64);
      const imgBytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) imgBytes[i] = bin.charCodeAt(i);
      const embedded = ann.dataUrl.includes('image/png')
        ? await pdfDoc.embedPng(imgBytes)
        : await pdfDoc.embedJpg(imgBytes);
      const drawW = ann.width * width;
      const drawH = ann.height * height;
      page.drawImage(embedded, {
        x: ann.x * width,
        y: height - (ann.y + ann.height) * height,
        width: drawW,
        height: drawH,
      });
    }
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

export async function inspectPdfFormFields(bytes: Uint8Array): Promise<DetectedFormField[]> {
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  const fields = form.getFields();
  const detected: DetectedFormField[] = [];

  for (const field of fields) {
    const name = field.getName();
    const ctor = field.constructor.name;
    try {
      if (ctor.includes('CheckBox')) {
        const cb = form.getCheckBox(name);
        detected.push({ name, kind: 'checkbox', value: cb.isChecked() });
      } else if (ctor.includes('Dropdown')) {
        const dd = form.getDropdown(name);
        const selected = dd.getSelected()[0] ?? '';
        detected.push({
          name,
          kind: 'dropdown',
          value: selected,
          options: dd.getOptions(),
        });
      } else {
        const tf = form.getTextField(name);
        detected.push({ name, kind: 'text', value: tf.getText() ?? '' });
      }
    } catch {
      // Skip unsupported widget subtypes safely
    }
  }

  return detected;
}

export async function applyPdfFormChanges(
  bytes: Uint8Array,
  existingValues: Record<string, string | boolean>,
  newFields: PdfFormFieldDraft[],
  flattenAfterFill: boolean
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const form = pdfDoc.getForm();
  const pages = pdfDoc.getPages();

  // 1. Update existing AcroForm fields
  for (const [name, val] of Object.entries(existingValues)) {
    try {
      const field = form.getField(name);
      const ctor = field.constructor.name;
      if (ctor.includes('CheckBox')) {
        const cb = form.getCheckBox(name);
        if (val === true) cb.check();
        else cb.uncheck();
      } else if (ctor.includes('Dropdown')) {
        const dd = form.getDropdown(name);
        if (typeof val === 'string' && val) dd.select(val);
      } else {
        const tf = form.getTextField(name);
        tf.setText(typeof val === 'string' ? val : String(val));
      }
    } catch {
      // Ignore fields that could not be updated
    }
  }

  // 2. Add user-created interactive AcroForm fields
  const usedNames = new Set(form.getFields().map((f) => f.getName()));
  for (let i = 0; i < newFields.length; i++) {
    const draft = newFields[i];
    const page = pages[draft.pageNumber - 1];
    if (!page) continue;
    const { width, height } = page.getSize();

    let fieldName = draft.name.trim() || `field_${i + 1}`;
    while (usedNames.has(fieldName)) {
      fieldName = `${fieldName}_${i + 1}`;
    }
    usedNames.add(fieldName);

    const w = Math.max(16, draft.width * width);
    const h = Math.max(16, draft.height * height);
    const xPos = draft.x * width;
    const yPos = height - (draft.y + draft.height) * height;

    if (draft.kind === 'checkbox') {
      const cb = form.createCheckBox(fieldName);
      cb.addToPage(page, {
        x: xPos,
        y: yPos,
        width: Math.min(w, 28),
        height: Math.min(h, 28),
        borderWidth: 1.5,
      });
      if (draft.defaultValue === true) cb.check();
    } else {
      const tf = form.createTextField(fieldName);
      tf.addToPage(page, {
        x: xPos,
        y: yPos,
        width: w,
        height: h,
        borderWidth: 1,
      });
      if (typeof draft.defaultValue === 'string' && draft.defaultValue) {
        tf.setText(draft.defaultValue);
      }
    }
  }

  if (flattenAfterFill) {
    form.flatten();
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

export async function applyScanFilterToDataUrl(
  rawDataUrl: string,
  filter: ScanFilterMode
): Promise<string> {
  if (filter === 'original') return rawDataUrl;

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error('Failed to load scanned image.'));
    el.src = rawDataUrl;
  });

  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return rawDataUrl;

  ctx.drawImage(img, 0, 0);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    if (filter === 'enhanced') {
      // Boost contrast & brighten paper background while keeping ink sharp
      for (let c = 0; c < 3; c++) {
        const norm = d[i + c] / 255;
        const contrasted = (norm - 0.45) * 1.45 + 0.55;
        d[i + c] = Math.max(0, Math.min(255, Math.round(contrasted * 255)));
      }
    } else if (filter === 'bw') {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const bw = lum > 142 ? 255 : Math.max(0, Math.round(lum * 0.65));
      d[i] = bw;
      d[i + 1] = bw;
      d[i + 2] = bw;
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL('image/jpeg', 0.9);
}

export async function buildPdfFromScans(
  scans: ScanPageItem[],
  pageSize: 'a4' | 'letter' | 'fit'
): Promise<Uint8Array> {
  if (scans.length === 0) {
    throw new Error('Capture or upload at least one scan first.');
  }
  const pdfDoc = await PDFDocument.create();

  for (const item of scans) {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`Could not decode scan "${item.name}".`));
      el.src = item.filteredDataUrl;
    });

    // Normalize rotation onto a canvas before embedding
    const rot = ((item.rotation % 360) + 360) % 360;
    const swap = rot === 90 || rot === 270;
    const w = swap ? img.height : img.width;
    const h = swap ? img.width : img.height;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();

    const jpgUrl = canvas.toDataURL('image/jpeg', 0.9);
    const base64 = jpgUrl.split(',')[1];
    const bin = atob(base64);
    const jpgBytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) jpgBytes[i] = bin.charCodeAt(i);
    const embedded = await pdfDoc.embedJpg(jpgBytes);

    let pageW = 595.28;
    let pageH = 841.89;
    if (pageSize === 'letter') {
      pageW = 612;
      pageH = 792;
    } else if (pageSize === 'fit') {
      pageW = w;
      pageH = h;
    }

    const page = pdfDoc.addPage([pageW, pageH]);
    const margin = pageSize === 'fit' ? 0 : 24;
    const availW = pageW - margin * 2;
    const availH = pageH - margin * 2;
    const scale = Math.min(availW / w, availH / h);
    const drawW = w * scale;
    const drawH = h * scale;
    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

interface HtmlTextBlock {
  kind: 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'code' | 'hr';
  text: string;
}

function extractBlocksFromHtml(htmlString: string): HtmlTextBlock[] {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlString, 'text/html');
  doc.querySelectorAll('script, style, noscript, svg').forEach((el) => el.remove());

  const blocks: HtmlTextBlock[] = [];
  const walk = (node: Element) => {
    const tag = node.tagName.toLowerCase();
    if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
      const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (t) blocks.push({ kind: tag, text: t });
      return;
    }
    if (tag === 'li') {
      const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (t) blocks.push({ kind: 'li', text: `• ${t}` });
      return;
    }
    if (tag === 'pre' || tag === 'blockquote') {
      const t = (node.textContent ?? '').trim();
      if (t) blocks.push({ kind: 'code', text: t });
      return;
    }
    if (tag === 'hr') {
      blocks.push({ kind: 'hr', text: '' });
      return;
    }
    if (tag === 'p') {
      const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (t) blocks.push({ kind: 'p', text: t });
      return;
    }
    if (node.children.length === 0) {
      const t = (node.textContent ?? '').replace(/\s+/g, ' ').trim();
      if (t) blocks.push({ kind: 'p', text: t });
      return;
    }
    Array.from(node.children).forEach(walk);
  };

  if (doc.body) {
    Array.from(doc.body.children).forEach(walk);
    if (blocks.length === 0) {
      const fallbackText = (doc.body.textContent ?? '').trim();
      if (fallbackText) {
        fallbackText.split(/\n{2,}/).forEach((chunk) => {
          const clean = chunk.replace(/\s+/g, ' ').trim();
          if (clean) blocks.push({ kind: 'p', text: clean });
        });
      }
    }
  }
  return blocks;
}

function wrapLineToWidth(
  text: string,
  font: Awaited<ReturnType<PDFDocument['embedFont']>>,
  fontSize: number,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    const width = font.widthOfTextAtSize(candidate.replace(/[^\x20-\x7E]/g, ' '), fontSize);
    if (width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function convertHtmlToPdf(
  htmlString: string,
  options: { pageSize: 'a4' | 'letter'; title?: string }
): Promise<Uint8Array> {
  const blocks = extractBlocksFromHtml(htmlString);
  if (blocks.length === 0) {
    throw new Error('Provide HTML content with readable text, headings, or lists.');
  }

  const pdfDoc = await PDFDocument.create();
  if (options.title) pdfDoc.setTitle(options.title);

  const regular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdfDoc.embedFont(StandardFonts.Courier);

  const pageW = options.pageSize === 'letter' ? 612 : 595.28;
  const pageH = options.pageSize === 'letter' ? 792 : 841.89;
  const margin = 52;
  const maxWidth = pageW - margin * 2;

  let page = pdfDoc.addPage([pageW, pageH]);
  let cursorY = pageH - margin;

  const ensureSpace = (needed: number) => {
    if (cursorY - needed < margin) {
      page = pdfDoc.addPage([pageW, pageH]);
      cursorY = pageH - margin;
    }
  };

  for (const block of blocks) {
    if (block.kind === 'hr') {
      ensureSpace(20);
      cursorY -= 6;
      page.drawLine({
        start: { x: margin, y: cursorY },
        end: { x: pageW - margin, y: cursorY },
        thickness: 0.75,
        color: rgb(0.84, 0.84, 0.86),
      });
      cursorY -= 14;
      continue;
    }

    const fontSize =
      block.kind === 'h1' ? 20 : block.kind === 'h2' ? 15 : block.kind === 'h3' ? 12.5 : block.kind === 'code' ? 9.5 : 10.8;
    const font =
      block.kind === 'h1' || block.kind === 'h2' || block.kind === 'h3'
        ? bold
        : block.kind === 'code'
          ? mono
          : regular;
    const lineHeight = fontSize * 1.45;
    const safeText = block.text.replace(/[^\x09\x0A\x20-\x7E]/g, ' ');
    const indent = block.kind === 'li' ? 12 : block.kind === 'code' ? 10 : 0;

    const rawParas = block.kind === 'code' ? safeText.split(/\r?\n/) : [safeText];
    if (block.kind === 'h1' || block.kind === 'h2') cursorY -= 6;

    for (const para of rawParas) {
      const lines = wrapLineToWidth(para, font, fontSize, maxWidth - indent);
      for (const line of lines) {
        ensureSpace(lineHeight + 4);
        page.drawText(line, {
          x: margin + indent,
          y: cursorY - fontSize,
          size: fontSize,
          font,
          color:
            block.kind === 'h1' || block.kind === 'h2' || block.kind === 'h3'
              ? rgb(0.07, 0.09, 0.15)
              : rgb(0.22, 0.25, 0.31),
        });
        cursorY -= lineHeight;
      }
    }
    cursorY -= block.kind === 'li' ? 4 : 8;
  }

  return await pdfDoc.save({ useObjectStreams: true });
}

export async function repairPdfDocument(
  bytes: Uint8Array,
  onProgress?: (percent: number) => void
): Promise<{ bytes: Uint8Array; mode: 'structural' | 'raster-recovery'; pageCount: number }> {
  onProgress?.(20);
  // Strategy 1: Structural object rebuild via tolerant PDFDocument.load + copyPages
  try {
    const brokenDoc = await PDFDocument.load(bytes, {
      ignoreEncryption: true,
      updateMetadata: false,
    });
    const count = brokenDoc.getPageCount();
    if (count > 0) {
      const cleanDoc = await PDFDocument.create();
      const pages = await cleanDoc.copyPages(brokenDoc, brokenDoc.getPageIndices());
      pages.forEach((p) => cleanDoc.addPage(p));
      onProgress?.(85);
      const rebuilt = await cleanDoc.save({ useObjectStreams: true });
      onProgress?.(100);
      return { bytes: rebuilt, mode: 'structural', pageCount: count };
    }
  } catch {
    // Fall through to resilient pdfjs-dist page recovery
  }

  // Strategy 2: Tolerant page-by-page raster reconstruction via pdfjs-dist
  const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
  const pdfDoc = await loadingTask.promise;
  const total = pdfDoc.numPages;
  const outDoc = await PDFDocument.create();

  for (let i = 1; i <= total; i++) {
    try {
      const page = await pdfDoc.getPage(i);
      const baseVp = page.getViewport({ scale: 1 });
      const renderVp = page.getViewport({ scale: 1.8 });
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.floor(renderVp.width));
      canvas.height = Math.max(1, Math.floor(renderVp.height));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport: renderVp, canvas }).promise;
        const jpgUrl = canvas.toDataURL('image/jpeg', 0.9);
        const base64 = jpgUrl.split(',')[1];
        const bin = atob(base64);
        const jpgBytes = new Uint8Array(bin.length);
        for (let b = 0; b < bin.length; b++) jpgBytes[b] = bin.charCodeAt(b);
        const embedded = await outDoc.embedJpg(jpgBytes);
        const outPage = outDoc.addPage([baseVp.width, baseVp.height]);
        outPage.drawImage(embedded, { x: 0, y: 0, width: baseVp.width, height: baseVp.height });
      }
    } catch {
      // Skip individual unrecoverable page rather than failing entire file
    }
    onProgress?.(20 + Math.round((i / total) * 75));
  }

  await loadingTask.destroy();
  if (outDoc.getPageCount() === 0) {
    throw new Error('This file is too severely corrupted or encrypted to recover any readable pages.');
  }

  const repaired = await outDoc.save({ useObjectStreams: true });
  onProgress?.(100);
  return { bytes: repaired, mode: 'raster-recovery', pageCount: outDoc.getPageCount() };
}
