export type ToolId =
  | 'merge'
  | 'split'
  | 'compress'
  | 'sign'
  | 'organize'
  | 'rotate'
  | 'remove-pages'
  | 'pdf-to-jpg'
  | 'jpg-to-pdf'
  | 'pdf-to-markdown'
  | 'redact'
  | 'compare'
  | 'grayscale'
  | 'watermark'
  | 'page-numbers'
  | 'crop'
  | 'metadata'
  | 'edit-pdf'
  | 'pdf-forms'
  | 'scan-to-pdf'
  | 'html-to-pdf'
  | 'repair-pdf'
  | 'performa-filler'
  | 'admission-file-cover';

export type ToolCategory =
  | 'all'
  | 'organize'
  | 'optimize'
  | 'convert'
  | 'edit'
  | 'privacy';

export interface PdfFileItem {
  id: string;
  name: string;
  size: number;
  pageCount: number;
  bytes: Uint8Array;
  thumbnailUrl: string | null;
  rotation: number; // 0, 90, 180, 270
}

export interface PageThumbnail {
  pageNumber: number;
  thumbnailUrl: string;
}

export type SplitMode = 'ranges' | 'fixed' | 'pages';

export interface SplitRangeItem {
  id: string;
  from: number;
  to: number;
}

export interface SplitOutputFile {
  id: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
  pageLabel: string;
}

export type CompressionLevel = 'extreme' | 'recommended' | 'lossless';

export interface CompressionResult {
  originalSize: number;
  compressedSize: number;
  savingsPercent: number;
  bytes: Uint8Array;
  fileName: string;
  pageCount: number;
  level: CompressionLevel;
  usedFallbackLossless?: boolean;
}

export interface ImageOutputFile {
  id: string;
  name: string;
  pageNumber: number;
  dataUrl: string;
  bytes: Uint8Array;
}

export interface PdfMetadataValues {
  title: string;
  author: string;
  subject: string;
  keywords: string;
}

export interface RedactionBox {
  id: string;
  pageNumber: number;
  /** Normalized 0..1 coordinates relative to page width/height */
  x: number;
  y: number;
  width: number;
  height: number;
}

export type PdfEditAnnotation =
  | {
      id: string;
      type: 'text';
      pageNumber: number;
      x: number; // normalized 0..1
      y: number; // normalized 0..1
      text: string;
      fontSize: number;
      colorHex: string;
    }
  | {
      id: string;
      type: 'box' | 'highlight';
      pageNumber: number;
      x: number;
      y: number;
      width: number;
      height: number;
      colorHex: string;
    }
  | {
      id: string;
      type: 'draw';
      pageNumber: number;
      points: { x: number; y: number }[];
      colorHex: string;
      strokeWidth: number;
    }
  | {
      id: string;
      type: 'image';
      pageNumber: number;
      x: number;
      y: number;
      width: number;
      height: number;
      dataUrl: string;
    };

export interface DetectedFormField {
  name: string;
  kind: 'text' | 'checkbox' | 'dropdown';
  value: string | boolean;
  options?: string[];
}

export interface PdfFormFieldDraft {
  id: string;
  kind: 'text' | 'checkbox';
  name: string;
  pageNumber: number;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number;
  height: number;
  defaultValue: string | boolean;
}

export type ScanFilterMode = 'original' | 'enhanced' | 'bw';

export interface ScanPageItem {
  id: string;
  name: string;
  rawDataUrl: string;
  filteredDataUrl: string;
  filter: ScanFilterMode;
  rotation: number;
}

export interface SessionProcessedFile {
  id: string;
  name: string;
  bytes: Uint8Array;
  sourceTool: ToolId;
  sourceToolLabel: string;
  createdAt: number;
}
