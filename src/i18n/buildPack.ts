import { ToolId } from '../types/pdf';
import { LocalePack, LocalizedToolText, UiCopy } from './types';

export interface CompactToolInput {
  slug: string;
  label: string;
  description: string;
  headline: string;
  workspaceSubtitle: string;
}

export type NewExtraToolId =
  | 'edit-pdf'
  | 'pdf-forms'
  | 'scan-to-pdf'
  | 'html-to-pdf'
  | 'repair-pdf'
  | 'performa-filler'
  | 'admission-file-cover';

export const EXTRA_TOOL_INPUT_DEFAULTS: Record<NewExtraToolId, CompactToolInput> = {
  'edit-pdf': {
    slug: 'edit-pdf',
    label: 'Edit PDF',
    description:
      'Add text notes, highlights, shapes, freehand drawings, and images onto any PDF page locally.',
    headline: 'Edit PDF pages with text, shapes, highlights, and drawings',
    workspaceSubtitle:
      'Place text annotations, highlights, shapes, and ink drawings inside browser memory with zero uploads.',
  },
  'pdf-forms': {
    slug: 'pdf-forms',
    label: 'PDF Forms',
    description:
      'Fill existing interactive PDF form fields or place new fillable text boxes and checkboxes locally.',
    headline: 'Fill existing PDF forms or add interactive fields',
    workspaceSubtitle:
      'Complete AcroForm inputs or stamp new fillable text boxes and checkboxes directly in your browser.',
  },
  'scan-to-pdf': {
    slug: 'scan-to-pdf',
    label: 'Scan to PDF',
    description:
      'Capture documents via camera or photo uploads, enhance contrast in B&W, and export clean PDFs.',
    headline: 'Scan paper documents to clean PDFs from your browser',
    workspaceSubtitle:
      'Snap pages with your camera or load photos, apply document contrast filters, and compile a crisp PDF.',
  },
  'html-to-pdf': {
    slug: 'html-to-pdf',
    label: 'HTML to PDF',
    description:
      'Convert pasted HTML markup or .html files into clean, paginated A4 or Letter PDF documents locally.',
    headline: 'Convert HTML markup and files into clean PDFs',
    workspaceSubtitle:
      'Paste HTML or drop an .html file, preview structured layout safely, and save a paginated PDF.',
  },
  'repair-pdf': {
    slug: 'repair-pdf',
    label: 'Repair PDF',
    description:
      'Rebuild broken PDF cross-reference tables or salvage readable pages from damaged files locally.',
    headline: 'Repair corrupted or unreadable PDF files locally',
    workspaceSubtitle:
      'Attempt tolerant structural recovery or page-by-page reconstruction on damaged PDFs in browser RAM.',
  },
  'performa-filler': {
    slug: 'performa-filler',
    label: 'Performa Filler',
    description:
      'Upload official performa or form PDFs, lock background content, and add custom editable text boxes with font and color controls.',
    headline: 'Fill official performas with custom text overlays and font controls',
    workspaceSubtitle:
      'Lock official performa backgrounds securely while adding custom text boxes with adjustable fonts, sizes, and writing colors.',
  },
  'admission-file-cover': {
    slug: 'file-cover-tag-maker',
    label: 'File & Folder Cover Tag Maker',
    description:
      'Design, customize, and print all types of file covers, folder tags, lever arch spine labels, and dual-split admission covers in standard sizes with PDF export.',
    headline: 'Create & print file covers, folder tags & binder spines in standard sizes',
    workspaceSubtitle:
      'Customize A4/Letter front covers, dual-split covers, lever-arch spine inserts, and folder side tags with handwriting styles, checkboxes, and instant PDF print.',
  },
};


export function buildLocalePack(
  ui: UiCopy,
  seoBrandSuffix: string,
  toolsInput: Omit<Record<ToolId, CompactToolInput>, NewExtraToolId> &
    Partial<Record<NewExtraToolId, CompactToolInput>>
): LocalePack {
  const mergedInput = {
    ...EXTRA_TOOL_INPUT_DEFAULTS,
    ...toolsInput,
  } as Record<ToolId, CompactToolInput>;

  const tools = {} as Record<ToolId, LocalizedToolText>;
  (Object.keys(mergedInput) as ToolId[]).forEach((id) => {
    const t = mergedInput[id];
    tools[id] = {
      slug: t.slug,
      label: t.label,
      description: t.description,
      headline: t.headline,
      workspaceSubtitle: t.workspaceSubtitle,
      seoTitle: `${t.label} – ${seoBrandSuffix} | LintelPDF`,
      seoDescription: t.description,
    };
  });
  return { ui, tools };
}
