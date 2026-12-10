import { CompressionLevel } from './pdf';

export type WorkflowToolId =
  | 'merge'
  | 'compress'
  | 'rotate'
  | 'watermark'
  | 'page-numbers'
  | 'crop'
  | 'grayscale'
  | 'metadata'
  | 'sign'
  | 'split'
  | 'pdf-to-jpg'
  | 'pdf-to-markdown';

export interface MergeStepConfig {
  kind: 'merge';
}

export interface CompressStepConfig {
  kind: 'compress';
  level: CompressionLevel;
}

export interface RotateStepConfig {
  kind: 'rotate';
  angle: 90 | 180 | 270;
}

export interface WatermarkStepConfig {
  kind: 'watermark';
  text: string;
  opacity: number;
  fontSize: number;
  angle: number;
  colorHex: string;
}

export interface PageNumbersStepConfig {
  kind: 'page-numbers';
  position: 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-center' | 'top-right';
  format: 'number' | 'page-of-total';
  startFrom: number;
  fontSize: number;
}

export interface CropStepConfig {
  kind: 'crop';
  marginPt: number;
}

export interface GrayscaleStepConfig {
  kind: 'grayscale';
  dpiScale: number;
}

export interface MetadataStepConfig {
  kind: 'metadata';
  stripAll: boolean;
  title: string;
  author: string;
}

export interface SignStepConfig {
  kind: 'sign';
  signerName: string;
  style: 'script' | 'serif' | 'sans';
  position: 'bottom-right' | 'bottom-left' | 'bottom-center';
  pages: 'last' | 'first' | 'all';
}

export interface SplitStepConfig {
  kind: 'split';
  interval: number;
}

export interface PdfToJpgStepConfig {
  kind: 'pdf-to-jpg';
  dpiScale: number;
}

export interface PdfToMarkdownStepConfig {
  kind: 'pdf-to-markdown';
}

export type WorkflowStepConfig =
  | MergeStepConfig
  | CompressStepConfig
  | RotateStepConfig
  | WatermarkStepConfig
  | PageNumbersStepConfig
  | CropStepConfig
  | GrayscaleStepConfig
  | MetadataStepConfig
  | SignStepConfig
  | SplitStepConfig
  | PdfToJpgStepConfig
  | PdfToMarkdownStepConfig;

export interface WorkflowStep {
  id: string;
  toolId: WorkflowToolId;
  config: WorkflowStepConfig;
}

export interface PdfWorkflow {
  id: string;
  name: string;
  description: string;
  steps: WorkflowStep[];
  enabled: boolean;
  createdAt: number;
  updatedAt: number;
  lastRunAt?: number;
  runCount?: number;
}

export interface WorkflowRunProgress {
  stepIndex: number;
  totalSteps: number;
  toolId: WorkflowToolId;
  percent: number;
  detail: string;
}

export interface WorkflowStepLog {
  stepId: string;
  toolId: WorkflowToolId;
  summary: string;
}

export interface WorkflowRunResult {
  fileName: string;
  mimeType: string;
  bytes: Uint8Array;
  isPdf: boolean;
  inputBytes: number;
  outputBytes: number;
  pageCount: number;
  processedFilesCount: number;
  stepLogs: WorkflowStepLog[];
}
