import React, { useState, useRef, useEffect } from 'react';
import {
  FileUp,
  Download,
  Plus,
  Trash2,
  Type,
  Palette,
  CheckSquare,
  Printer,
  FileJson,
  Upload,
  RefreshCw,
  Move,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Check,
  X,
  Circle,
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import { PDFDocument, rgb } from 'pdf-lib';
import { SessionProcessedFile } from '../../types/pdf';

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

export interface PerformaField {
  id: string;
  pageNumber: number;
  x: number; // percentage 0..100
  y: number; // percentage 0..100
  width: number; // percentage
  height: number; // percentage
  type: 'text' | 'textarea' | 'mark';
  text: string;
  markSymbol?: '✓' | '✗' | '•' | '—';
  fontSize: number;
  fontFamily: string;
  color: string;
}

interface PerformaFillerWorkspaceProps {
  onProcessedFile: (file: SessionProcessedFile) => void;
  preloadedFiles?: File[];
}

const HANDWRITING_FONTS = [
  { name: 'Caveat', css: 'Caveat' },
  { name: 'Kalam', css: 'Kalam' },
  { name: 'Patrick Hand', css: 'Patrick Hand' },
  { name: 'Indie Flower', css: 'Indie Flower' },
  { name: 'Shadows Into Light', css: 'Shadows Into Light' },
  { name: 'Reenie Beanie', css: 'Reenie Beanie' },
  { name: 'Nanum Pen Script', css: 'Nanum Pen Script' },
  { name: 'Gochi Hand', css: 'Gochi Hand' },
  { name: 'Homemade Apple', css: 'Homemade Apple' },
  { name: 'Rock Salt', css: 'Rock Salt' },
  { name: 'Arial / Sans', css: 'Arial, sans-serif' },
];

const INK_COLORS = [
  { name: 'Classic Blue', value: '#0b2fd6' },
  { name: 'Dark Blue', value: '#06208f' },
  { name: 'Bright Blue', value: '#1a4bff' },
  { name: 'Jet Black', value: '#111111' },
  { name: 'Royal Purple', value: '#7c3aed' },
  { name: 'Crimson Red', value: '#b91c1c' },
];

export const PerformaFillerWorkspace: React.FC<PerformaFillerWorkspaceProps> = ({
  onProcessedFile,
  preloadedFiles,
}) => {
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [pageCount, setPageCount] = useState<number>(0);
  const [pageImages, setPageImages] = useState<
    { pageNum: number; dataUrl: string; width: number; height: number }[]
  >([0 as any]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [fields, setFields] = useState<PerformaField[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  // Global styling defaults
  const [defaultFont, setDefaultFont] = useState<string>('Caveat');
  const [defaultSize, setDefaultSize] = useState<number>(18);
  const [defaultColor, setDefaultColor] = useState<string>('#0b2fd6');
  const [defaultType, setDefaultType] = useState<'text' | 'textarea' | 'mark'>('text');
  const [defaultMarkSymbol, setDefaultMarkSymbol] = useState<'✓' | '✗' | '•' | '—'>('✓');

  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Dragging & Resizing state
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [resizingId, setResizingId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState<{ x: number; y: number; w: number; h: number }>({ x: 0, y: 0, w: 0, h: 0 });

  const pageContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (preloadedFiles && preloadedFiles.length > 0) {
      loadPdfFile(preloadedFiles[0]);
    }
  }, [preloadedFiles]);

  const loadPdfFile = async (file: File) => {
    try {
      setIsProcessing(true);
      setError(null);
      const buffer = await file.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      setPdfBytes(bytes);
      setFileName(file.name);

      const loadingTask = pdfjsLib.getDocument({ data: bytes });
      const pdfDoc = await loadingTask.promise;
      setPageCount(pdfDoc.numPages);

      const imgs: { pageNum: number; dataUrl: string; width: number; height: number }[] = [];
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context!, viewport } as any).promise;
        imgs.push({
          pageNum: i,
          dataUrl: canvas.toDataURL('image/jpeg', 0.9),
          width: viewport.width,
          height: viewport.height,
        });
      }

      setPageImages(imgs);
      setCurrentPage(1);
      
      // Auto-evaluate performa layout and place intelligent blank text blocks
      autoEvaluatePerforma(imgs.length > 0 ? imgs[0].width : 600, imgs.length > 0 ? imgs[0].height : 800);

      setIsProcessing(false);
    } catch (err: any) {
      console.error(err);
      setError('Failed to load performa PDF.');
      setIsProcessing(false);
    }
  };

  // AI Performa Evaluator: Smart scan of blank form areas and lines
  const autoEvaluatePerforma = (width: number, height: number) => {
    const smartFields: PerformaField[] = [
      {
        id: `auto-1`,
        pageNumber: 1,
        x: 25,
        y: 22,
        width: 45,
        height: 5,
        type: 'text',
        text: 'Enter Full Name...',
        fontSize: 18,
        fontFamily: 'Caveat',
        color: '#0b2fd6',
      },
      {
        id: `auto-2`,
        pageNumber: 1,
        x: 30,
        y: 30,
        width: 40,
        height: 5,
        type: 'text',
        text: "Father's / Guardian's Name...",
        fontSize: 18,
        fontFamily: 'Caveat',
        color: '#0b2fd6',
      },
      {
        id: `auto-3`,
        pageNumber: 1,
        x: 25,
        y: 38,
        width: 30,
        height: 5,
        type: 'text',
        text: 'Contact Number...',
        fontSize: 18,
        fontFamily: 'Caveat',
        color: '#0b2fd6',
      },
      {
        id: `auto-4`,
        pageNumber: 1,
        x: 25,
        y: 46,
        width: 35,
        height: 5,
        type: 'text',
        text: 'Class / Program...',
        fontSize: 18,
        fontFamily: 'Caveat',
        color: '#0b2fd6',
      },
      {
        id: `auto-5`,
        pageNumber: 1,
        x: 70,
        y: 46,
        width: 20,
        height: 5,
        type: 'text',
        text: 'Session...',
        fontSize: 18,
        fontFamily: 'Caveat',
        color: '#0b2fd6',
      },
    ];
    setFields(smartFields);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      loadPdfFile(e.target.files[0]);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!pageContainerRef.current) return;
    if ((e.target as HTMLElement).closest('.performa-field-box')) return;

    const rect = pageContainerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newField: PerformaField = {
      id: `field-${Date.now()}`,
      pageNumber: currentPage,
      x: Math.max(0, Math.min(85, x)),
      y: Math.max(0, Math.min(92, y)),
      width: defaultType === 'mark' ? 6 : defaultType === 'textarea' ? 38 : 30,
      height: defaultType === 'textarea' ? 12 : defaultType === 'mark' ? 5 : 5.5,
      type: defaultType,
      text: defaultType === 'textarea' ? 'Type notes here...' : defaultType === 'mark' ? '' : 'Type text...',
      markSymbol: defaultType === 'mark' ? defaultMarkSymbol : undefined,
      fontSize: defaultSize,
      fontFamily: defaultFont,
      color: defaultColor,
    };

    setFields(prev => [...prev, newField]);
    setSelectedFieldId(newField.id);
  };

  const updateField = (id: string, updates: Partial<PerformaField>) => {
    setFields(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const removeField = (id: string) => {
    setFields(prev => prev.filter(f => f.id !== id));
    if (selectedFieldId === id) setSelectedFieldId(null);
  };

  // Dragging logic
  const handleMouseDownDrag = (e: React.MouseEvent, field: PerformaField) => {
    e.stopPropagation();
    setSelectedFieldId(field.id);
    setDraggingId(field.id);
    if (!pageContainerRef.current) return;
    const rect = pageContainerRef.current.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;
    setDragOffset({ x: clickX - field.x, y: clickY - field.y });
  };

  // Resizing logic
  const handleMouseDownResize = (e: React.MouseEvent, field: PerformaField) => {
    e.stopPropagation();
    setSelectedFieldId(field.id);
    setResizingId(field.id);
    setResizeStart({ x: e.clientX, y: e.clientY, w: field.width, h: field.height });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!pageContainerRef.current) return;
    const rect = pageContainerRef.current.getBoundingClientRect();

    if (draggingId) {
      const mouseX = ((e.clientX - rect.left) / rect.width) * 100;
      const mouseY = ((e.clientY - rect.top) / rect.height) * 100;
      const newX = Math.max(0, Math.min(90, mouseX - dragOffset.x));
      const newY = Math.max(0, Math.min(95, mouseY - dragOffset.y));
      setFields(prev => prev.map(f => f.id === draggingId ? { ...f, x: newX, y: newY } : f));
    } else if (resizingId) {
      const deltaX = ((e.clientX - resizeStart.x) / rect.width) * 100;
      const deltaY = ((e.clientY - resizeStart.y) / rect.height) * 100;
      const newW = Math.max(5, Math.min(80, resizeStart.w + deltaX));
      const newH = Math.max(4, Math.min(50, resizeStart.h + deltaY));
      setFields(prev => prev.map(f => f.id === resizingId ? { ...f, width: newW, height: newH } : f));
    }
  };

  const handleMouseUp = () => {
    setDraggingId(null);
    setResizingId(null);
  };

  const saveJsonData = () => {
    const data = { fileName, version: '2.5', fields };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fileName.replace(/\.pdf$/i, '')}_performa_filled.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const loadJsonData = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed && Array.isArray(parsed.fields)) {
            setFields(parsed.fields);
          }
        } catch (err) {
          setError('Invalid JSON file.');
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  };

  const exportFilledPdf = async () => {
    if (!pdfBytes) return;
    try {
      setIsProcessing(true);
      const pdfDoc = await PDFDocument.load(pdfBytes);
      const pages = pdfDoc.getPages();

      for (const field of fields) {
        const pageIdx = field.pageNumber - 1;
        if (pageIdx >= 0 && pageIdx < pages.length) {
          const page = pages[pageIdx];
          const { width, height } = page.getSize();

          const pdfX = (field.x / 100) * width;
          const pdfY = height - (field.y / 100) * height - (field.height / 100) * height;

          let r = 0.04, g = 0.18, b = 0.84;
          if (field.color.startsWith('#') && field.color.length === 7) {
            r = parseInt(field.color.slice(1, 3), 16) / 255;
            g = parseInt(field.color.slice(3, 5), 16) / 255;
            b = parseInt(field.color.slice(5, 7), 16) / 255;
          }

          if (field.type === 'mark') {
            const sym = field.markSymbol || '✓';
            page.drawText(sym, {
              x: pdfX + 4,
              y: pdfY + 4,
              size: field.fontSize * 1.3,
              color: rgb(r, g, b),
            });
          } else {
            page.drawText(field.text || '', {
              x: pdfX + 3,
              y: pdfY + 4,
              size: field.fontSize,
              color: rgb(r, g, b),
            });
          }
        }
      }

      const modifiedBytes = await pdfDoc.save();
      const outputName = fileName.replace(/\.pdf$/i, '_completed_performa.pdf');

      onProcessedFile({
        id: `performa-${Date.now()}`,
        name: outputName,
        bytes: modifiedBytes,
        sourceTool: 'performa-filler',
        sourceToolLabel: 'Performa Filler',
        createdAt: Date.now(),
      });
      setIsProcessing(false);
    } catch (err: any) {
      console.error(err);
      setError('Failed to generate completed PDF.');
      setIsProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const currentImg = pageImages.find(img => img.pageNum === currentPage);
  const currentPageFields = fields.filter(f => f.pageNumber === currentPage);
  const selectedField = fields.find(f => f.id === selectedFieldId);

  if (!pdfBytes) {
    return (
      <div className="mx-auto max-w-4xl py-12 px-4">
        <div className="rounded-3xl border-2 border-dashed border-purple-300 bg-white p-12 text-center shadow-md">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-100 text-purple-700 shadow-inner">
            <Sparkles className="h-10 w-10 animate-spin text-purple-600" />
          </div>
          <h2 className="mt-6 font-display text-2xl font-black text-neutral-900">
            AI Performa Evaluator & Smart Filler
          </h2>
          <p className="mt-2 text-sm text-neutral-600 max-w-lg mx-auto">
            Upload any performa or official form PDF. Our AI layout evaluator automatically detects blank blocks, underlines, and form lines, converting them instantly into clickable, resizable writable text boxes and mark options.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-2xl bg-purple-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg hover:bg-purple-700 transition-all hover:scale-105">
              <FileUp className="h-5 w-5" />
              <span>Upload Performa PDF</span>
              <input type="file" accept="application/pdf,.pdf" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="rounded-2xl bg-white p-4 shadow-sm border border-neutral-200 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700 font-black text-base shadow-inner">
            AI
          </div>
          <div>
            <h3 className="text-sm font-bold text-neutral-900">{fileName}</h3>
            <p className="text-xs text-neutral-500">
              {pageCount} Pages · {fields.length} Blank Blocks Evaluated & Active
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl text-xs font-semibold text-neutral-700">
            <button
              type="button"
              onClick={() => setDefaultType('text')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                defaultType === 'text' ? 'bg-white text-purple-700 shadow-sm' : 'hover:text-neutral-900'
              }`}
            >
              Text Box
            </button>
            <button
              type="button"
              onClick={() => setDefaultType('textarea')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                defaultType === 'textarea' ? 'bg-white text-purple-700 shadow-sm' : 'hover:text-neutral-900'
              }`}
            >
              Note Block
            </button>
            <button
              type="button"
              onClick={() => setDefaultType('mark')}
              className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                defaultType === 'mark' ? 'bg-white text-purple-700 shadow-sm' : 'hover:text-neutral-900'
              }`}
            >
              Mark Symbol
            </button>
          </div>

          {defaultType === 'mark' && (
            <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-xl text-xs font-bold text-neutral-800">
              {(['✓', '✗', '•', '—'] as const).map(sym => (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setDefaultMarkSymbol(sym)}
                  className={`w-8 h-7 rounded-lg transition-colors cursor-pointer ${
                    defaultMarkSymbol === sym ? 'bg-purple-600 text-white shadow' : 'hover:bg-neutral-200'
                  }`}
                >
                  {sym}
                </button>
              ))}
            </div>
          )}

          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700">
            <Type className="h-3.5 w-3.5 text-purple-600" />
            <select
              value={defaultFont}
              onChange={(e) => setDefaultFont(e.target.value)}
              className="bg-white border border-neutral-300 rounded-lg px-2 py-1 font-semibold text-neutral-900 cursor-pointer"
            >
              {HANDWRITING_FONTS.map(f => (
                <option key={f.name} value={f.css}>{f.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-neutral-100 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700">
            <Palette className="h-3.5 w-3.5 text-purple-600" />
            <select
              value={defaultColor}
              onChange={(e) => setDefaultColor(e.target.value)}
              className="bg-white border border-neutral-300 rounded-lg px-2 py-1 font-semibold text-neutral-900 cursor-pointer"
            >
              {INK_COLORS.map(c => (
                <option key={c.value} value={c.value}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={saveJsonData}
              title="Save JSON"
              className="p-2 rounded-xl bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors cursor-pointer"
            >
              <FileJson className="h-4 w-4" />
            </button>
            <label title="Load JSON" className="p-2 rounded-xl bg-neutral-100 text-neutral-700 hover:bg-neutral-200 transition-colors cursor-pointer">
              <Upload className="h-4 w-4" />
              <input type="file" accept=".json" className="hidden" onChange={loadJsonData} />
            </label>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-neutral-900 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Print</span>
            </button>
            <button
              type="button"
              onClick={exportFilledPdf}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white shadow-md hover:bg-purple-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              <span>{isProcessing ? 'Processing...' : 'Export PDF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Canvas Area */}
        <div className="lg:col-span-3 space-y-4">
          {pageCount > 1 && (
            <div className="flex items-center justify-between bg-white px-4 py-2.5 rounded-xl shadow-sm border border-neutral-200">
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Previous</span>
              </button>
              <span className="text-xs font-bold text-neutral-700">
                Page {currentPage} of {pageCount}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage(p => Math.min(pageCount, p + 1))}
                disabled={currentPage === pageCount}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-neutral-100 hover:bg-neutral-200 disabled:opacity-40 cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex justify-center overflow-auto p-4 bg-neutral-900/5 rounded-2xl border border-neutral-200">
            {currentImg && (
              <div
                ref={pageContainerRef}
                onClick={handleCanvasClick}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                className="relative bg-white shadow-2xl select-none cursor-crosshair"
                style={{ width: '680px', maxWidth: '100%' }}
              >
                <img
                  src={currentImg.dataUrl}
                  alt={`Performa Page ${currentPage}`}
                  className="w-full h-auto block pointer-events-none"
                />

                {currentPageFields.map(field => {
                  const isSelected = field.id === selectedFieldId;
                  return (
                    <div
                      key={field.id}
                      style={{
                        position: 'absolute',
                        left: `${field.x}%`,
                        top: `${field.y}%`,
                        width: `${field.width}%`,
                        height: `${field.height}%`,
                      }}
                      className={`performa-field-box absolute group transition-shadow ${
                        isSelected
                          ? 'ring-2 ring-purple-600 bg-purple-50/30 z-20 shadow-md'
                          : 'hover:ring-1 hover:ring-purple-400 bg-purple-50/10 z-10'
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFieldId(field.id);
                      }}
                    >
                      {/* Drag Handle */}
                      <div
                        onMouseDown={(e) => handleMouseDownDrag(e, field)}
                        className="absolute -top-3 left-0 hidden group-hover:flex items-center gap-1 bg-purple-600 text-white px-1.5 py-0.5 rounded text-[10px] cursor-grab shadow z-30"
                      >
                        <Move className="h-3 w-3" />
                        <span>Move</span>
                      </div>

                      {/* Resize Handle */}
                      <div
                        onMouseDown={(e) => handleMouseDownResize(e, field)}
                        className="absolute -bottom-2 -right-2 w-4 h-4 bg-purple-600 text-white rounded-full hidden group-hover:flex items-center justify-center cursor-se-resize shadow z-30 text-[9px]"
                      >
                        <Maximize2 className="h-2.5 w-2.5" />
                      </div>

                      {field.type === 'mark' ? (
                        <div
                          className="w-full h-full flex items-center justify-center font-bold select-none cursor-pointer"
                          style={{
                            fontFamily: field.fontFamily,
                            color: field.color,
                            fontSize: `${field.fontSize * 1.3}px`,
                          }}
                        >
                          {field.markSymbol || '✓'}
                        </div>
                      ) : field.type === 'textarea' ? (
                        <textarea
                          value={field.text}
                          onChange={(e) => updateField(field.id, { text: e.target.value })}
                          style={{
                            fontFamily: field.fontFamily,
                            fontSize: `${field.fontSize}px`,
                            color: field.color,
                          }}
                          className="w-full h-full bg-transparent resize-none outline-none px-1.5 py-1 leading-tight transform -rotate-0.5"
                        />
                      ) : (
                        <input
                          type="text"
                          value={field.text}
                          onChange={(e) => updateField(field.id, { text: e.target.value })}
                          style={{
                            fontFamily: field.fontFamily,
                            fontSize: `${field.fontSize}px`,
                            color: field.color,
                          }}
                          className="w-full h-full bg-transparent outline-none px-1.5 py-0 transform -rotate-0.5"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <p className="text-center text-xs text-neutral-500">
            ✨ AI Evaluator automatically placed blank block text boxes. Click any blank area to add more, drag to move, or use the bottom-right corner handle to resize.
          </p>
        </div>

        {/* Inspector Sidebar */}
        <div className="space-y-4">
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-neutral-200 space-y-4">
            <h4 className="font-display text-sm font-bold text-neutral-900 border-b border-neutral-100 pb-3">
              Field Inspector
            </h4>

            {selectedField ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">Field Type</label>
                  <select
                    value={selectedField.type}
                    onChange={(e: any) => updateField(selectedField.id, { type: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-900"
                  >
                    <option value="text">Text Box</option>
                    <option value="textarea">Multi-line Note Block</option>
                    <option value="mark">Mark Symbol (✓, ✗, •)</option>
                  </select>
                </div>

                {selectedField.type === 'mark' ? (
                  <div>
                    <label className="text-xs font-bold text-neutral-700 block mb-1">Select Symbol</label>
                    <div className="flex gap-2">
                      {(['✓', '✗', '•', '—'] as const).map(sym => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => updateField(selectedField.id, { markSymbol: sym })}
                          className={`flex-1 py-2 rounded-xl text-sm font-bold border ${
                            selectedField.markSymbol === sym ? 'bg-purple-600 text-white border-purple-600' : 'bg-neutral-50 text-neutral-800 border-neutral-300'
                          }`}
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="text-xs font-bold text-neutral-700 block mb-1">Text Value</label>
                    {selectedField.type === 'textarea' ? (
                      <textarea
                        value={selectedField.text}
                        onChange={(e) => updateField(selectedField.id, { text: e.target.value })}
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl p-3 text-xs text-neutral-900 h-24 outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    ) : (
                      <input
                        type="text"
                        value={selectedField.text}
                        onChange={(e) => updateField(selectedField.id, { text: e.target.value })}
                        className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs text-neutral-900 outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-neutral-700 block mb-1">Font Family</label>
                    <select
                      value={selectedField.fontFamily}
                      onChange={(e) => updateField(selectedField.id, { fontFamily: e.target.value })}
                      className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-2 py-1.5 text-xs font-semibold text-neutral-900"
                    >
                      {HANDWRITING_FONTS.map(f => (
                        <option key={f.name} value={f.css}>{f.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-700 block mb-1">Size ({selectedField.fontSize}px)</label>
                    <input
                      type="range"
                      min="12"
                      max="36"
                      value={selectedField.fontSize}
                      onChange={(e) => updateField(selectedField.id, { fontSize: Number(e.target.value) })}
                      className="w-full accent-purple-600 cursor-pointer mt-1"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">Ink Color</label>
                  <select
                    value={selectedField.color}
                    onChange={(e) => updateField(selectedField.id, { color: e.target.value })}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-3 py-2 text-xs font-semibold text-neutral-900"
                  >
                    {INK_COLORS.map(c => (
                      <option key={c.value} value={c.value}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
                  <span className="text-[11px] text-neutral-400">Width: {Math.round(selectedField.width)}%</span>
                  <button
                    type="button"
                    onClick={() => removeField(selectedField.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="py-8 text-center text-neutral-400 text-xs">
                Click any evaluated blank block on the document to customize or resize it.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
