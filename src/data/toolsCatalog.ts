import {
  Combine,
  Contrast,
  Crop,
  EyeOff,
  FileCode2,
  FileDiff,
  FileDown,
  FileEdit,
  FileImage,
  FileMinus,
  FileSliders,
  FormInput,
  Globe,
  Hash,
  ImagePlus,
  LayoutGrid,
  PenTool,
  RotateCw,
  ScanLine,
  Scissors,
  Stamp,
  Wrench,
} from 'lucide-react';
import { ToolCategory, ToolId } from '../types/pdf';

export interface ToolCatalogEntry {
  id: ToolId;
  slug: string;
  label: string;
  category: Exclude<ToolCategory, 'all'>;
  description: string;
  headline: string;
  workspaceSubtitle: string;
  seoTitle: string;
  seoDescription: string;
  icon: typeof Combine;
  iconBg: string;
  iconColor: string;
  featured?: boolean;
}

export const TOOL_CATEGORIES: { id: ToolCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'organize', label: 'Organize PDF' },
  { id: 'optimize', label: 'Optimize PDF' },
  { id: 'convert', label: 'Convert PDF' },
  { id: 'edit', label: 'Edit PDF' },
  { id: 'privacy', label: 'Privacy & Review' },
];

export const TOOLS_CATALOG: ToolCatalogEntry[] = [
  {
    id: 'merge',
    slug: 'merge-pdf',
    label: 'Merge PDF',
    category: 'organize',
    featured: true,
    description:
      'Combine PDFs in the order you want with fast drag-and-drop reordering right in your browser.',
    headline: 'Merge PDF files in the exact order you want',
    workspaceSubtitle:
      'Combine multiple PDF documents into one unified file locally with drag-and-drop sorting and rotation.',
    seoTitle: 'Merge PDF Online Free – Combine PDF Files Privately | LintelPDF',
    seoDescription:
      'Combine and merge multiple PDF files in any order directly in your browser. 100% private drag-and-drop PDF merger with zero uploads.',
    icon: Combine,
    iconBg: 'bg-[#FEE2E2]',
    iconColor: 'text-[#E5322D]',
  },
  {
    id: 'split',
    slug: 'split-pdf',
    label: 'Split PDF',
    category: 'organize',
    featured: true,
    description:
      'Separate one page or a whole set for easy conversion into independent PDF files or a ZIP archive.',
    headline: 'Split a PDF into separate pages or custom ranges',
    workspaceSubtitle:
      'Extract individual pages, split by fixed intervals, or isolate custom page ranges without uploading a single byte.',
    seoTitle: 'Split PDF Online Free – Extract PDF Pages & Ranges | LintelPDF',
    seoDescription:
      'Split PDF documents by custom page ranges, fixed intervals, or extract individual pages locally in your browser with zero uploads.',
    icon: Scissors,
    iconBg: 'bg-[#FEE2E2]',
    iconColor: 'text-[#E5322D]',
  },
  {
    id: 'compress',
    slug: 'compress-pdf',
    label: 'Compress PDF',
    category: 'optimize',
    featured: true,
    description:
      'Reduce file size while optimizing for maximal PDF quality with Extreme, Recommended, or Lossless modes.',
    headline: 'Reduce PDF file size while keeping pages readable',
    workspaceSubtitle:
      'Optimize heavy PDFs directly inside your browser with Extreme, Recommended, or Lossless compression and side-by-side preview.',
    seoTitle: 'Compress PDF Online Free – Reduce PDF File Size Locally | LintelPDF',
    seoDescription:
      'Shrink oversized PDF files directly in your browser with Extreme, Recommended, or Lossless compression and visual quality verification.',
    icon: FileDown,
    iconBg: 'bg-[#DCFCE7]',
    iconColor: 'text-[#16A34A]',
  },
  {
    id: 'sign',
    slug: 'sign-pdf',
    label: 'Sign PDF',
    category: 'edit',
    featured: true,
    description:
      'Draw, type, or upload your signature and place it directly onto any PDF page locally.',
    headline: 'Sign PDF documents right in your browser',
    workspaceSubtitle:
      'Create a drawn, typed, or image signature and stamp it accurately onto any page without uploading confidential contracts.',
    seoTitle: 'Sign PDF Online Free – Add Signature to PDF Privately | LintelPDF',
    seoDescription:
      'Draw, type, or upload a signature and place it on any PDF page locally in your browser. Fast, free, and 100% private.',
    icon: PenTool,
    iconBg: 'bg-[#DBEAFE]',
    iconColor: 'text-[#2563EB]',
  },
  {
    id: 'organize',
    slug: 'organize-pdf',
    label: 'Organize PDF',
    category: 'organize',
    description:
      'Sort pages of your PDF file however you like. Reorder, rotate, or delete PDF pages visually.',
    headline: 'Organize, reorder, and clean PDF pages',
    workspaceSubtitle:
      'Drag visual page thumbnails to reorder your document, rotate pages, or delete unwanted sheets.',
    seoTitle: 'Organize PDF Pages – Reorder & Delete Pages Online | LintelPDF',
    seoDescription:
      'Reorder, rotate, and delete individual PDF pages visually in your browser with zero server uploads.',
    icon: LayoutGrid,
    iconBg: 'bg-[#FFEDD5]',
    iconColor: 'text-[#EA580C]',
  },
  {
    id: 'rotate',
    slug: 'rotate-pdf',
    label: 'Rotate PDF',
    category: 'edit',
    description:
      'Rotate your PDFs the way you need them. Fix upside-down scans or rotate multiple pages at once.',
    headline: 'Rotate PDF pages to the right orientation',
    workspaceSubtitle:
      'Rotate individual pages or every page in 90-degree increments locally in browser memory.',
    seoTitle: 'Rotate PDF Online Free – Fix Page Orientation Locally | LintelPDF',
    seoDescription:
      'Rotate individual PDF pages or entire documents 90, 180, or 270 degrees privately inside your browser.',
    icon: RotateCw,
    iconBg: 'bg-[#F3E8FF]',
    iconColor: 'text-[#7C3AED]',
  },
  {
    id: 'remove-pages',
    slug: 'remove-pages',
    label: 'Remove Pages',
    category: 'organize',
    description:
      'Click any unwanted pages in your document to remove them and export a clean PDF immediately.',
    headline: 'Remove unwanted pages from any PDF',
    workspaceSubtitle:
      'Select pages to delete from your PDF using visual previews and save the updated document locally.',
    seoTitle: 'Remove Pages from PDF Online Free | LintelPDF',
    seoDescription:
      'Delete unwanted pages from any PDF document visually in your browser without uploading files.',
    icon: FileMinus,
    iconBg: 'bg-[#FEE2E2]',
    iconColor: 'text-[#DC2626]',
  },
  {
    id: 'pdf-to-jpg',
    slug: 'pdf-to-jpg',
    label: 'PDF to JPG',
    category: 'convert',
    description:
      'Convert each PDF page into a crisp JPG image and download individually or as a ZIP bundle.',
    headline: 'Convert PDF pages into high-resolution JPG images',
    workspaceSubtitle:
      'Render every PDF page cleanly onto local browser canvas and export sharp JPG files.',
    seoTitle: 'PDF to JPG Converter Online Free – High Quality Images | LintelPDF',
    seoDescription:
      'Convert PDF pages to high-resolution JPG images in your browser and download individually or as a ZIP archive.',
    icon: FileImage,
    iconBg: 'bg-[#FEF3C7]',
    iconColor: 'text-[#D97706]',
  },
  {
    id: 'jpg-to-pdf',
    slug: 'jpg-to-pdf',
    label: 'JPG to PDF',
    category: 'convert',
    description:
      'Convert JPG and PNG images to PDF in seconds. Easily adjust page size, orientation, and margins.',
    headline: 'Convert JPG and PNG images into a PDF document',
    workspaceSubtitle:
      'Arrange images in sequence, select A4, Letter, or Fit sizing, and build a PDF locally.',
    seoTitle: 'JPG to PDF Converter Online Free – Images to PDF | LintelPDF',
    seoDescription:
      'Convert JPG and PNG images into a unified PDF with custom page sizes, orientation, and margins in your browser.',
    icon: ImagePlus,
    iconBg: 'bg-[#FEF3C7]',
    iconColor: 'text-[#D97706]',
  },
  {
    id: 'pdf-to-markdown',
    slug: 'pdf-to-markdown',
    label: 'PDF to Markdown',
    category: 'convert',
    description:
      'Turn PDFs into structured Markdown and plain text locally. Great for notes, docs, and AI prompts.',
    headline: 'Extract clean Markdown and text from any PDF',
    workspaceSubtitle:
      'Parse headings, paragraphs, and page sections directly inside your browser for instant copy or .md download.',
    seoTitle: 'PDF to Markdown Converter Online Free – Extract Text | LintelPDF',
    seoDescription:
      'Convert PDF documents to clean Markdown (.md) and plain text directly in your browser with zero uploads.',
    icon: FileCode2,
    iconBg: 'bg-[#E0F2FE]',
    iconColor: 'text-[#0284C7]',
  },
  {
    id: 'redact',
    slug: 'redact-pdf',
    label: 'Redact PDF',
    category: 'privacy',
    description:
      'Draw permanent blackout masks over sensitive names, numbers, or clauses so text cannot be copied.',
    headline: 'Permanently redact sensitive content from PDFs',
    workspaceSubtitle:
      'Draw redaction boxes over private data and flatten pages locally so hidden text is permanently destroyed.',
    seoTitle: 'Redact PDF Online Free – Permanently Blackout Text | LintelPDF',
    seoDescription:
      'Permanently redact confidential text and regions in PDF files locally inside your browser with zero server uploads.',
    icon: EyeOff,
    iconBg: 'bg-[#DBEAFE]',
    iconColor: 'text-[#1D4ED8]',
  },
  {
    id: 'compare',
    slug: 'compare-pdf',
    label: 'Compare PDF',
    category: 'privacy',
    description:
      'Compare two PDF versions side by side or with visual pixel-diff highlighting to spot edits.',
    headline: 'Compare two PDF documents side by side',
    workspaceSubtitle:
      'Inspect revisions page-by-page with synchronized views and an automatic visual difference overlay.',
    seoTitle: 'Compare PDF Online Free – Visual PDF Diff Checker | LintelPDF',
    seoDescription:
      'Compare two PDF documents side by side and highlight visual differences privately inside your browser.',
    icon: FileDiff,
    iconBg: 'bg-[#DBEAFE]',
    iconColor: 'text-[#2563EB]',
  },
  {
    id: 'grayscale',
    slug: 'grayscale-pdf',
    label: 'Grayscale PDF',
    category: 'optimize',
    description:
      'Convert color PDFs into crisp black-and-white grayscale documents for printing and compact archiving.',
    headline: 'Convert a color PDF to crisp grayscale',
    workspaceSubtitle:
      'Render pages in balanced monochrome luminance locally to save color ink and reduce embedded image weight.',
    seoTitle: 'Grayscale PDF Online Free – Black & White PDF Converter | LintelPDF',
    seoDescription:
      'Convert color PDF documents to black-and-white grayscale locally in your browser for clean printing.',
    icon: Contrast,
    iconBg: 'bg-[#DCFCE7]',
    iconColor: 'text-[#15803D]',
  },
  {
    id: 'watermark',
    slug: 'watermark-pdf',
    label: 'Watermark',
    category: 'edit',
    description:
      'Stamp custom text watermarks over your PDF in seconds. Choose typography size, angle, and opacity.',
    headline: 'Stamp a custom text watermark across your PDF',
    workspaceSubtitle:
      'Preview any page and apply confidential or draft text watermarks across every page with zero uploads.',
    seoTitle: 'Watermark PDF Online Free – Add Text Stamp | LintelPDF',
    seoDescription:
      'Add custom text watermarks to PDF documents with configurable opacity, size, and rotation in your browser.',
    icon: Stamp,
    iconBg: 'bg-[#F3E8FF]',
    iconColor: 'text-[#7C3AED]',
  },
  {
    id: 'page-numbers',
    slug: 'page-numbers',
    label: 'Page Numbers',
    category: 'edit',
    description:
      'Add page numbers into PDFs with ease. Choose header or footer position, format, and start index.',
    headline: 'Add clean page numbers to your PDF',
    workspaceSubtitle:
      'Insert automatic page numbering into headers or footers across every page in seconds.',
    seoTitle: 'Add Page Numbers to PDF Online Free | LintelPDF',
    seoDescription:
      'Insert customizable page numbers into PDF headers or footers directly inside your browser.',
    icon: Hash,
    iconBg: 'bg-[#F3E8FF]',
    iconColor: 'text-[#7C3AED]',
  },
  {
    id: 'crop',
    slug: 'crop-pdf',
    label: 'Crop PDF',
    category: 'edit',
    description:
      'Crop margins of PDF documents cleanly and apply uniform trim insets across every page.',
    headline: 'Crop margins from PDF pages',
    workspaceSubtitle:
      'Preview trim insets across any page and tighten white margins across your PDF locally.',
    seoTitle: 'Crop PDF Online Free – Trim PDF Page Margins | LintelPDF',
    seoDescription:
      'Trim and crop white margins from PDF pages directly in your browser with live page previews.',
    icon: Crop,
    iconBg: 'bg-[#E0E7FF]',
    iconColor: 'text-[#4F46E5]',
  },
  {
    id: 'metadata',
    slug: 'scrub-metadata',
    label: 'Scrub Metadata',
    category: 'privacy',
    description:
      'Inspect, edit, or strip hidden Title, Author, and Producer metadata from PDFs for privacy.',
    headline: 'Edit or scrub hidden PDF metadata for privacy',
    workspaceSubtitle:
      'Review document properties or strip identifying author and software metadata before sharing.',
    seoTitle: 'Scrub & Edit PDF Metadata Online Free | LintelPDF',
    seoDescription:
      'Inspect, edit, or completely strip hidden Title, Author, and Producer metadata from PDF files locally.',
    icon: FileSliders,
    iconBg: 'bg-[#DBEAFE]',
    iconColor: 'text-[#2563EB]',
  },
  {
    id: 'edit-pdf',
    slug: 'edit-pdf',
    label: 'Edit PDF',
    category: 'edit',
    description:
      'Add text annotations, highlight bars, rectangle shapes, freehand drawings, and images onto any PDF page locally.',
    headline: 'Edit PDF pages with text, shapes, highlights, and drawings',
    workspaceSubtitle:
      'Place text notes, freehand ink strokes, highlights, and image overlays onto any page inside browser memory.',
    seoTitle: 'Edit PDF Online Free – Add Text, Shapes & Drawings | LintelPDF',
    seoDescription:
      'Add custom text, highlights, shapes, freehand drawings, and images to PDF files directly in your browser with zero server uploads.',
    icon: FileEdit,
    iconBg: 'bg-[#F3E8FF]',
    iconColor: 'text-[#7C3AED]',
  },
  {
    id: 'pdf-forms',
    slug: 'pdf-forms',
    label: 'PDF Forms',
    category: 'edit',
    description:
      'Fill existing interactive PDF form fields or place new fillable text boxes and checkboxes directly in your browser.',
    headline: 'Fill existing PDF forms or add interactive fields',
    workspaceSubtitle:
      'Detect and complete AcroForm fields or stamp new fillable text inputs and checkboxes with zero uploads.',
    seoTitle: 'PDF Forms Filler & Builder Online Free | LintelPDF',
    seoDescription:
      'Fill interactive PDF forms or build new fillable text fields and checkboxes locally inside your browser without uploading files.',
    icon: FormInput,
    iconBg: 'bg-[#EDE9FE]',
    iconColor: 'text-[#6D28D9]',
  },
  {
    id: 'scan-to-pdf',
    slug: 'scan-to-pdf',
    label: 'Scan to PDF',
    category: 'convert',
    description:
      'Capture documents via webcam or camera photos, enhance text contrast in black-and-white, and export clean PDFs.',
    headline: 'Scan paper documents to clean PDFs from your browser',
    workspaceSubtitle:
      'Snap pages with your camera or drop phone photos, apply B&W document contrast filters, and compile a crisp PDF.',
    seoTitle: 'Scan to PDF Online Free – Camera & Photo Scanner | LintelPDF',
    seoDescription:
      'Scan paper documents from your camera or photo uploads, enhance contrast in B&W, and export clean PDFs directly in your browser.',
    icon: ScanLine,
    iconBg: 'bg-[#FEF3C7]',
    iconColor: 'text-[#D97706]',
  },
  {
    id: 'html-to-pdf',
    slug: 'html-to-pdf',
    label: 'HTML to PDF',
    category: 'convert',
    description:
      'Convert pasted HTML markup or uploaded .html files into clean, paginated A4 or Letter PDF documents locally.',
    headline: 'Convert HTML markup and files into clean PDFs',
    workspaceSubtitle:
      'Paste HTML or drop an .html file, preview rendered layout safely, and save a crisp paginated PDF in your browser.',
    seoTitle: 'HTML to PDF Converter Online Free – Local & Private | LintelPDF',
    seoDescription:
      'Convert HTML code snippets and local .html files into clean, structured A4 or Letter PDF documents directly in your browser.',
    icon: Globe,
    iconBg: 'bg-[#E0F2FE]',
    iconColor: 'text-[#0284C7]',
  },
  {
    id: 'repair-pdf',
    slug: 'repair-pdf',
    label: 'Repair PDF',
    category: 'optimize',
    description:
      'Rebuild broken PDF cross-reference tables or salvage readable pages from damaged files locally in browser memory.',
    headline: 'Repair corrupted or unreadable PDF files locally',
    workspaceSubtitle:
      'Attempt tolerant structural object recovery or page-by-page reconstruction on damaged PDFs with zero server uploads.',
    seoTitle: 'Repair PDF Online Free – Fix Corrupted PDF Files | LintelPDF',
    seoDescription:
      'Repair corrupted or broken PDF files directly in your browser by rebuilding object trees or recovering readable pages locally.',
    icon: Wrench,
    iconBg: 'bg-[#DCFCE7]',
    iconColor: 'text-[#15803D]',
  },
  {
    id: 'performa-filler',
    slug: 'performa-filler',
    label: 'Performa Filler',
    category: 'edit',
    featured: true,
    description:
      'Upload official performa or form PDFs, lock original content securely as background, and add custom editable text boxes with font and color controls.',
    headline: 'Fill official performas with custom text overlays and font controls',
    workspaceSubtitle:
      'Lock official performa backgrounds securely while adding custom text boxes with adjustable fonts, sizes, and writing colors, then export as PDF.',
    seoTitle: 'Performa Filler Online Free – Fill Official PDF Forms | LintelPDF',
    seoDescription:
      'Upload official performa PDFs, add custom HTML text overlays with font and color customization, lock original content, and export as PDF.',
    icon: FileEdit,
    iconBg: 'bg-[#F3E8FF]',
    iconColor: 'text-[#7C3AED]',
  },
  {
    id: 'admission-file-cover',
    slug: 'file-cover-tag-maker',
    label: 'File & Folder Cover Tag Maker',
    category: 'edit',
    featured: true,
    description:
      'Design, customize, and print all types of file covers, folder tags, lever arch spine labels, and dual-split admission covers in standard sizes with PDF export.',
    headline: 'Create & print file covers, folder tags & binder spines in standard sizes',
    workspaceSubtitle:
      'Customize A4/Letter front covers, dual-split covers, lever-arch spine inserts, and folder side tags with handwriting styles, checkboxes, and instant PDF print.',
    seoTitle: 'File & Folder Cover Tag Maker Online Free – PDF Spine & Label Generator | LintelPDF',
    seoDescription:
      'Create professional folder covers, binder spine labels, lever arch tags, and admission file covers in standard A4, Letter, and spine sizes with handwriting fonts and instant PDF download.',
    icon: FormInput,
    iconBg: 'bg-[#E0F2FE]',
    iconColor: 'text-[#0284C7]',
  },
];

export function getToolBySlug(slug: string): ToolCatalogEntry | undefined {
  const clean = slug.replace(/^\/+|\/+$/g, '').toLowerCase();
  return TOOLS_CATALOG.find(
    (t) =>
      t.slug === clean ||
      t.id === clean ||
      (t.id === 'admission-file-cover' &&
        (clean === 'admission-file-cover' ||
          clean === 'file-cover-tag-maker' ||
          clean === 'folder-tags' ||
          clean === 'file-cover'))
  );
}

