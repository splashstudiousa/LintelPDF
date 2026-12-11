import React, { useState } from 'react';
import {
  Printer,
  Download,
  RotateCcw,
  Sliders,
  Type,
  Palette,
  Check,
  FolderArchive,
  Layers,
  FileText,
  Tag,
  Scissors,
  Bookmark,
  Sparkles,
  ShieldCheck,
  CheckSquare,
  Square,
  HelpCircle,
} from 'lucide-react';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export type TemplatePrototypeId =
  | 'admission'
  | 'lever_arch_spines'
  | 'office_project'
  | 'legal_docket'
  | 'medical_patient'
  | 'accounting_audit'
  | 'hanging_tabs'
  | 'combo_binder';

export type PrintOrientationMode = 'cover' | 'side' | 'combo';
export type PaperSizeStandard = 'a4' | 'letter' | 'a5_dual';

interface FileCoverTagMakerWorkspaceProps {
  onProcessedFile?: (file: any) => void;
}

const TEMPLATE_PRESETS: {
  id: TemplatePrototypeId;
  name: string;
  category: string;
  icon: typeof FileText;
  description: string;
  defaultMode: PrintOrientationMode;
  defaultPaper: PaperSizeStandard;
}[] = [
  {
    id: 'admission',
    name: 'School Admission File (Dual A4)',
    category: 'Education & Admissions',
    icon: FileText,
    description: '2 admission file covers per A4 sheet with handwriting fonts, S/O & D/O tick marks, and cut guides.',
    defaultMode: 'cover',
    defaultPaper: 'a4',
  },
  {
    id: 'lever_arch_spines',
    name: 'Lever Arch Box Spine Tags (4-Up)',
    category: 'Office & Filing',
    icon: Tag,
    description: 'Set of 4 colorful lever-arch spine labels with category bars, volume numbers, and indexing lines.',
    defaultMode: 'side',
    defaultPaper: 'a4',
  },
  {
    id: 'office_project',
    name: 'Corporate Project Dossier Cover',
    category: 'Business & Management',
    icon: FolderArchive,
    description: 'Executive front cover with project code, department, confidentiality badge, and manager metadata.',
    defaultMode: 'cover',
    defaultPaper: 'a4',
  },
  {
    id: 'combo_binder',
    name: 'Combo: Front Cover + Side Spine',
    category: 'All-In-One Binder',
    icon: Layers,
    description: 'Prints both the front cover and matching binder spine label side-by-side on a single A4 page.',
    defaultMode: 'combo',
    defaultPaper: 'a4',
  },
  {
    id: 'legal_docket',
    name: 'Legal Case Brief & Court Docket',
    category: 'Legal & Judiciary',
    icon: Bookmark,
    description: 'Court case folder cover with jurisdiction, suit number, plaintiff vs defendant, and counsel fields.',
    defaultMode: 'cover',
    defaultPaper: 'a4',
  },
  {
    id: 'medical_patient',
    name: 'Medical & Patient Record File',
    category: 'Healthcare & Clinical',
    icon: ShieldCheck,
    description: 'Clinical hospital file cover with MRN/Patient ID, consultant doctor, ward/bed, and blood group.',
    defaultMode: 'cover',
    defaultPaper: 'a4',
  },
  {
    id: 'accounting_audit',
    name: 'Accounting & Tax Audit Binder',
    category: 'Finance & Tax',
    icon: FileText,
    description: 'Fiscal year audit file cover with ledger range, voucher batch numbers, and audit sign-off blocks.',
    defaultMode: 'cover',
    defaultPaper: 'a4',
  },
  {
    id: 'hanging_tabs',
    name: 'Hanging Folder Tabs (8-Up)',
    category: 'Filing Inserts',
    icon: Tag,
    description: 'Sheet of 8 compact insert tabs for suspension file plastic holders with color category bars.',
    defaultMode: 'side',
    defaultPaper: 'a4',
  },
];

const FONTS_LIST = [
  { id: 'Caveat', name: 'Caveat (Handwriting)', cursive: true },
  { id: 'Kalam', name: 'Kalam (Marker Style)', cursive: true },
  { id: 'Patrick Hand', name: 'Patrick Hand (Neat Pen)', cursive: true },
  { id: 'Indie Flower', name: 'Indie Flower (Casual)', cursive: true },
  { id: 'Shadows Into Light', name: 'Shadows Into Light (Clean Script)', cursive: true },
  { id: 'Gochi Hand', name: 'Gochi Hand (School Chalk)', cursive: true },
  { id: 'Inter', name: 'Inter (Modern Sans)', cursive: false },
  { id: 'Times New Roman', name: 'Times New Roman (Legal Serif)', cursive: false },
  { id: 'Courier New', name: 'Courier New (Typewriter)', cursive: false },
];

const INK_COLORS = [
  { id: '#0b2fd6', name: 'Classic Blue', hex: '#0b2fd6' },
  { id: '#06208f', name: 'Royal Navy', hex: '#06208f' },
  { id: '#111111', name: 'Executive Black', hex: '#111111' },
  { id: '#15803d', name: 'Forest Green', hex: '#15803d' },
  { id: '#b91c1c', name: 'Crimson Red', hex: '#b91c1c' },
  { id: '#6b21a8', name: 'Deep Purple', hex: '#6b21a8' },
];

const ACCENT_BAR_COLORS = [
  { id: 'blue', name: 'Blue', bg: '#2563eb', border: '#1d4ed8', text: '#ffffff' },
  { id: 'red', name: 'Red', bg: '#dc2626', border: '#b91c1c', text: '#ffffff' },
  { id: 'green', name: 'Green', bg: '#16a34a', border: '#15803d', text: '#ffffff' },
  { id: 'amber', name: 'Amber', bg: '#d97706', border: '#b45309', text: '#ffffff' },
  { id: 'purple', name: 'Purple', bg: '#7c3aed', border: '#6d28d9', text: '#ffffff' },
  { id: 'slate', name: 'Charcoal', bg: '#334155', border: '#1e293b', text: '#ffffff' },
  { id: 'teal', name: 'Teal', bg: '#0d9488', border: '#0f766e', text: '#ffffff' },
];

export const FileCoverTagMakerWorkspace: React.FC<FileCoverTagMakerWorkspaceProps> = () => {
  const [selectedPreset, setSelectedPreset] = useState<TemplatePrototypeId>('admission');
  const [printMode, setPrintMode] = useState<PrintOrientationMode>('cover');
  const [paperSize, setPaperSize] = useState<PaperSizeStandard>('a4');
  const [fontFamily, setFontFamily] = useState<string>('Caveat');
  const [fontSize, setFontSize] = useState<number>(26);
  const [isBold, setIsBold] = useState<boolean>(true);
  const [inkColor, setInkColor] = useState<string>('#0b2fd6');
  const [accentColor, setAccentColor] = useState<string>('blue');
  const [borderStyle, setBorderStyle] = useState<'double' | 'solid' | 'filigree' | 'modern'>('double');
  const [markSymbol, setMarkSymbol] = useState<'✓' | '✗' | '•'>('✓');
  const [sameOnBoth, setSameOnBoth] = useState<boolean>(true);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);

  // Admission Data
  const [adm1, setAdm1] = useState({
    title: 'ADMISSION FORM FILE COVER',
    institution: 'OXFORD GRAMMAR SCHOOL & COLLEGE',
    studentName: 'Ayesha Malik',
    isSo: true,
    isDo: false,
    guardianName: 'Muhammad Tariq Malik',
    contactNumber: '+92 300 1234567',
    className: 'Grade 2 - Ibne Sina',
    sessionYear: '2026 - 2027',
    rollNo: 'OGS-26-084',
  });

  const [adm2, setAdm2] = useState({
    title: 'ADMISSION FORM FILE COVER',
    institution: 'OXFORD GRAMMAR SCHOOL & COLLEGE',
    studentName: 'Ayesha Malik',
    isSo: true,
    isDo: false,
    guardianName: 'Muhammad Tariq Malik',
    contactNumber: '+92 300 1234567',
    className: 'Grade 2 - Ibne Sina',
    sessionYear: '2026 - 2027',
    rollNo: 'OGS-26-084',
  });

  // Lever Arch Spine Data (4 spine tags)
  const [spineTags, setSpineTags] = useState([
    {
      vol: 'VOL. 01',
      title: 'FINANCIAL STATEMENTS',
      category: 'FINANCE & ACCOUNTS',
      code: 'REF: FIN-2026-A',
      dateRange: 'JAN 2026 – JUN 2026',
      notes: 'Quarterly Audits & Bank Books',
      accent: 'blue',
    },
    {
      vol: 'VOL. 02',
      title: 'TAX INVOICES & VOUCHERS',
      category: 'FINANCE & ACCOUNTS',
      code: 'REF: TAX-2026-B',
      dateRange: 'JUL 2026 – DEC 2026',
      notes: 'GST Filings & Vendor Chits',
      accent: 'red',
    },
    {
      vol: 'VOL. 03',
      title: 'HUMAN RESOURCES DOSSIERS',
      category: 'HR & TALENT OPERATIONS',
      code: 'REF: HR-EMP-2026',
      dateRange: 'ANNUAL 2026',
      notes: 'Staff Agreements & Health Plan',
      accent: 'green',
    },
    {
      vol: 'VOL. 04',
      title: 'LEGAL CONTRACTS & NDAs',
      category: 'CORPORATE COUNSEL',
      code: 'REF: LEG-CORP-04',
      dateRange: 'PERMANENT ARCHIVE',
      notes: 'Client Service Agreements',
      accent: 'amber',
    },
  ]);

  // Office Project Cover Data
  const [officeData, setOfficeData] = useState({
    orgName: 'ENTERPRISE SOLUTIONS CORP',
    deptName: 'STRATEGIC INNOVATION & TECHNOLOGY',
    projectTitle: 'GLOBAL DIGITAL MIGRATION 2026',
    confidentiality: 'CONFIDENTIAL - INTERNAL USE ONLY',
    fileRef: 'PRJ-2026-DX-9901',
    preparedFor: 'Executive Steering Board',
    projectManager: 'Sarah Jenkins, PMP',
    dateCreated: 'March 15, 2026',
    retentionUntil: 'December 2035',
    summaryNotes: 'Comprehensive technical architecture, cloud infrastructure benchmarks, compliance audits, and rollout milestones.',
  });

  // Legal Docket Cover Data
  const [legalData, setLegalData] = useState({
    courtName: 'IN THE HIGH COURT OF COMMERCE & CHANCERY',
    jurisdiction: 'COMMERCIAL APPELLATE DIVISION',
    suitNumber: 'SUIT NO. HC/COM/2026/0491',
    plaintiff: 'APEX METRICS GLOBAL LTD.',
    defendant: 'HORIZON DYNAMICS HOLDINGS INC.',
    matterTitle: 'IN THE MATTER OF: SPECIFIC PERFORMANCE OF CONTRACT & COPYRIGHT INFRINGEMENT',
    counselName: 'Barrister Alexander Vance & Associates',
    filingDate: '12th April 2026',
    hearingDate: '18th May 2026',
    urgency: 'URGENT HEARING PENDING',
  });

  // Medical Record Data
  const [medicalData, setMedicalData] = useState({
    hospitalName: 'ST. JUDE MEMORIAL SPECIALTY HOSPITAL',
    patientName: 'Eleanor Vance',
    patientId: 'MRN-8849-012',
    ageGender: '34 Yrs / Female',
    consultant: 'Dr. Robert Chen, MD (Cardiology)',
    wardRoom: 'Ward 4B / Private Suite 208',
    bloodGroup: 'O Positive (O+)',
    allergies: 'Penicillin, Latex, NSAIDs',
    admissionDate: '02 March 2026',
    diagnosis: 'Acute Coronary Syndrome - Elective Angioplasty Record',
  });

  // Accounting Audit Data
  const [auditData, setAuditData] = useState({
    companyName: 'SPLASH LOGISTICS INTERNATIONAL INC.',
    fiscalYear: 'FISCAL YEAR 2025 - 2026',
    ledgerName: 'GENERAL LEDGER & VOUCHER ARCHIVE',
    voucherRange: 'VCH #00100 TO #04950',
    accountant: 'Muzammil Farooq (Senior Comptroller)',
    auditorApproved: 'KPMG External Audit Team',
    boxLocation: 'ARCHIVE ROOM B - SHELF 04 - BAY 12',
  });

  // Hanging tabs data (8 items)
  const [hangingTabs, setHangingTabs] = useState([
    { id: 1, title: 'INVOICES 2026', code: 'ACC-01', color: 'blue' },
    { id: 2, title: 'PAYROLL RECORDS', code: 'HR-02', color: 'green' },
    { id: 3, title: 'CLIENT CONTRACTS', code: 'LEG-03', color: 'purple' },
    { id: 4, title: 'BANK STATEMENTS', code: 'BNK-04', color: 'red' },
    { id: 5, title: 'TAX RETURNS (Q1)', code: 'TAX-05', color: 'amber' },
    { id: 6, title: 'VENDOR AGREEMENTS', code: 'VND-06', color: 'teal' },
    { id: 7, title: 'UTILITY BILLS', code: 'UTL-07', color: 'slate' },
    { id: 8, title: 'BOARD MINUTES', code: 'DIR-08', color: 'blue' },
  ]);

  const activeAccent = ACCENT_BAR_COLORS.find((c) => c.id === accentColor) || ACCENT_BAR_COLORS[0];

  const handleAdm1Change = (key: string, val: any) => {
    const updated = { ...adm1, [key]: val };
    setAdm1(updated);
    if (sameOnBoth) {
      setAdm2(updated);
    }
  };

  const handleAdm2Change = (key: string, val: any) => {
    if (sameOnBoth) return;
    setAdm2((prev) => ({ ...prev, [key]: val }));
  };

  const handleSpineChange = (index: number, field: string, val: string) => {
    setSpineTags((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleHangingTabChange = (index: number, field: string, val: string) => {
    setHangingTabs((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handlePresetSelect = (presetId: TemplatePrototypeId) => {
    setSelectedPreset(presetId);
    const p = TEMPLATE_PRESETS.find((x) => x.id === presetId);
    if (p) {
      setPrintMode(p.defaultMode);
      setPaperSize(p.defaultPaper);
      if (presetId === 'admission') {
        setFontFamily('Caveat');
        setFontSize(28);
        setIsBold(true);
        setInkColor('#0b2fd6');
      } else if (presetId === 'office_project' || presetId === 'accounting_audit') {
        setFontFamily('Inter');
        setFontSize(22);
        setIsBold(false);
        setInkColor('#111111');
      } else if (presetId === 'legal_docket') {
        setFontFamily('Times New Roman');
        setFontSize(24);
        setIsBold(true);
        setInkColor('#111111');
      } else if (presetId === 'lever_arch_spines' || presetId === 'hanging_tabs') {
        setFontFamily('Inter');
        setFontSize(22);
        setIsBold(true);
        setInkColor('#111111');
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // High-Resolution Vector PDF Export using pdf-lib
  const handleExportPdf = async () => {
    try {
      setIsGeneratingPdf(true);
      const pdfDoc = await PDFDocument.create();
      
      // Page size in points: A4 is 595.28 x 841.89 pt
      const isLetter = paperSize === 'letter';
      const pageWidth = isLetter ? 612 : 595.28;
      const pageHeight = isLetter ? 792 : 841.89;

      const page = pdfDoc.addPage([pageWidth, pageHeight]);
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);

      const margin = 28;
      const contentWidth = pageWidth - margin * 2;
      const contentHeight = pageHeight - margin * 2;

      // Draw background border
      page.drawRectangle({
        x: margin,
        y: margin,
        width: contentWidth,
        height: contentHeight,
        borderWidth: 1.5,
        borderColor: rgb(0.2, 0.2, 0.2),
        color: rgb(1, 1, 1),
      });

      // Template Specific PDF Vector Rendering
      if (selectedPreset === 'admission') {
        const halfHeight = (contentHeight - 20) / 2;

        // Top Half
        drawAdmissionPdfHalf(page, margin + 8, margin + halfHeight + 16, contentWidth - 16, halfHeight - 12, adm1, helvetica, helveticaBold);

        // Dashed Cut Line in Center
        const cutY = margin + halfHeight + 6;
        for (let x = margin + 10; x < pageWidth - margin - 10; x += 14) {
          page.drawLine({
            start: { x, y: cutY },
            end: { x: x + 8, y: cutY },
            thickness: 1,
            color: rgb(0.5, 0.5, 0.5),
          });
        }
        page.drawText('✂ CUT ALONG DASHED LINE', {
          x: pageWidth / 2 - 50,
          y: cutY + 4,
          size: 7,
          font: helvetica,
          color: rgb(0.4, 0.4, 0.4),
        });

        // Bottom Half
        drawAdmissionPdfHalf(page, margin + 8, margin + 8, contentWidth - 16, halfHeight - 12, sameOnBoth ? adm1 : adm2, helvetica, helveticaBold);

      } else if (selectedPreset === 'lever_arch_spines') {
        // Draw 4 vertical spine tags
        const spineWidth = (contentWidth - 30) / 4;
        spineTags.forEach((tag, idx) => {
          const xPos = margin + 10 + idx * (spineWidth + 8);
          drawSpineTagPdf(page, xPos, margin + 10, spineWidth, contentHeight - 20, tag, helvetica, helveticaBold, idx);
        });

      } else {
        // General Cover / Office / Legal / Medical PDF
        drawGeneralCoverPdf(page, margin + 12, margin + 12, contentWidth - 24, contentHeight - 24, selectedPreset, helvetica, helveticaBold, timesBold);
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes as unknown as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `${selectedPreset}_file_tag_${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error generating vector PDF:', err);
      // Fallback to browser print if local vector construction hits an unhandled edge case
      window.print();
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // PDF helper for admission cover half
  function drawAdmissionPdfHalf(
    page: any,
    x: number,
    y: number,
    w: number,
    h: number,
    data: typeof adm1,
    fontNorm: any,
    fontBld: any
  ) {
    // Inner border
    page.drawRectangle({
      x,
      y,
      width: w,
      height: h,
      borderWidth: 2,
      borderColor: rgb(0.1, 0.1, 0.1),
    });

    // Title box
    const titleBoxW = w * 0.8;
    const titleBoxH = 26;
    const titleBoxX = x + (w - titleBoxW) / 2;
    const titleBoxY = y + h - titleBoxH - 16;
    page.drawRectangle({
      x: titleBoxX,
      y: titleBoxY,
      width: titleBoxW,
      height: titleBoxH,
      borderWidth: 1.5,
      borderColor: rgb(0, 0, 0),
      color: rgb(0.97, 0.97, 0.97),
    });
    page.drawText(data.title, {
      x: titleBoxX + 24,
      y: titleBoxY + 7,
      size: 14,
      font: fontBld,
      color: rgb(0, 0, 0),
    });

    let currentY = titleBoxY - 32;

    // Student Name
    page.drawText('Student Name:', { x: x + 20, y: currentY, size: 10, font: fontBld, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(data.studentName, { x: x + 110, y: currentY, size: 14, font: fontBld, color: rgb(0.04, 0.18, 0.84) });
    page.drawLine({ start: { x: x + 105, y: currentY - 3 }, end: { x: x + w - 24, y: currentY - 3 }, thickness: 1, color: rgb(0, 0, 0) });

    currentY -= 36;
    // S/O or D/O & Guardian
    page.drawText('S/O', { x: x + 20, y: currentY, size: 10, font: fontBld, color: rgb(0, 0, 0) });
    page.drawRectangle({ x: x + 44, y: currentY - 2, width: 14, height: 14, borderWidth: 1, borderColor: rgb(0, 0, 0) });
    if (data.isSo) page.drawText('X', { x: x + 47, y: currentY + 1, size: 11, font: fontBld, color: rgb(0.04, 0.18, 0.84) });

    page.drawText('D/O', { x: x + 68, y: currentY, size: 10, font: fontBld, color: rgb(0, 0, 0) });
    page.drawRectangle({ x: x + 92, y: currentY - 2, width: 14, height: 14, borderWidth: 1, borderColor: rgb(0, 0, 0) });
    if (data.isDo) page.drawText('X', { x: x + 95, y: currentY + 1, size: 11, font: fontBld, color: rgb(0.04, 0.18, 0.84) });

    page.drawText(data.guardianName, { x: x + 130, y: currentY, size: 13, font: fontBld, color: rgb(0.04, 0.18, 0.84) });
    page.drawLine({ start: { x: x + 120, y: currentY - 3 }, end: { x: x + w - 24, y: currentY - 3 }, thickness: 1, color: rgb(0, 0, 0) });

    currentY -= 36;
    // Contact Number
    page.drawText('Contact Number:', { x: x + 20, y: currentY, size: 10, font: fontBld, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(data.contactNumber, { x: x + 120, y: currentY, size: 13, font: fontBld, color: rgb(0.04, 0.18, 0.84) });
    page.drawLine({ start: { x: x + 115, y: currentY - 3 }, end: { x: x + w - 24, y: currentY - 3 }, thickness: 1, color: rgb(0, 0, 0) });

    currentY -= 36;
    // Class & Session
    const colHalf = (w - 48) / 2;
    page.drawText('Class Applying For:', { x: x + 20, y: currentY, size: 9, font: fontBld, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(data.className, { x: x + 20, y: currentY - 16, size: 12, font: fontBld, color: rgb(0.04, 0.18, 0.84) });
    page.drawLine({ start: { x: x + 20, y: currentY - 20 }, end: { x: x + 20 + colHalf, y: currentY - 20 }, thickness: 1, color: rgb(0, 0, 0) });

    page.drawText('Session:', { x: x + 28 + colHalf, y: currentY, size: 9, font: fontBld, color: rgb(0.2, 0.2, 0.2) });
    page.drawText(data.sessionYear, { x: x + 28 + colHalf, y: currentY - 16, size: 12, font: fontBld, color: rgb(0.04, 0.18, 0.84) });
    page.drawLine({ start: { x: x + 28 + colHalf, y: currentY - 20 }, end: { x: x + w - 20, y: currentY - 20 }, thickness: 1, color: rgb(0, 0, 0) });
  }

  // PDF helper for spine tag
  function drawSpineTagPdf(
    page: any,
    x: number,
    y: number,
    w: number,
    h: number,
    tag: typeof spineTags[0],
    fontNorm: any,
    fontBld: any,
    index: number
  ) {
    // Outer border with dashed cut guide
    page.drawRectangle({
      x,
      y,
      width: w,
      height: h,
      borderWidth: 1,
      borderColor: rgb(0.3, 0.3, 0.3),
      color: rgb(1, 1, 1),
    });

    // Color header band
    const headerH = 48;
    const headerY = y + h - headerH;
    page.drawRectangle({
      x,
      y: headerY,
      width: w,
      height: headerH,
      color: index === 0 ? rgb(0.14, 0.38, 0.92) : index === 1 ? rgb(0.86, 0.15, 0.15) : index === 2 ? rgb(0.09, 0.64, 0.29) : rgb(0.85, 0.46, 0.02),
    });

    page.drawText(tag.vol, {
      x: x + 12,
      y: headerY + 16,
      size: 16,
      font: fontBld,
      color: rgb(1, 1, 1),
    });

    // Category
    page.drawText(tag.category, {
      x: x + 8,
      y: headerY - 20,
      size: 8,
      font: fontBld,
      color: rgb(0.4, 0.4, 0.4),
    });

    // Vertical / Big Title
    page.drawText(tag.title, {
      x: x + 8,
      y: headerY - 45,
      size: 12,
      font: fontBld,
      color: rgb(0, 0, 0),
    });

    // Code & Date Range
    page.drawText(tag.code, {
      x: x + 8,
      y: y + 80,
      size: 9,
      font: fontBld,
      color: rgb(0.1, 0.1, 0.1),
    });
    page.drawText(tag.dateRange, {
      x: x + 8,
      y: y + 64,
      size: 8,
      font: fontNorm,
      color: rgb(0.3, 0.3, 0.3),
    });

    // Index lines
    for (let i = 0; i < 4; i++) {
      const lineY = y + 160 + i * 28;
      page.drawLine({
        start: { x: x + 8, y: lineY },
        end: { x: x + w - 8, y: lineY },
        thickness: 0.8,
        color: rgb(0.7, 0.7, 0.7),
      });
    }

    // Bottom archival code
    page.drawRectangle({
      x: x + 8,
      y: y + 12,
      width: w - 16,
      height: 24,
      borderWidth: 1,
      borderColor: rgb(0, 0, 0),
      color: rgb(0.95, 0.95, 0.95),
    });
    page.drawText(`LINTEL-SPINE #${index + 1}`, {
      x: x + 16,
      y: y + 20,
      size: 8,
      font: fontBld,
      color: rgb(0, 0, 0),
    });
  }

  // General cover PDF
  function drawGeneralCoverPdf(
    page: any,
    x: number,
    y: number,
    w: number,
    h: number,
    preset: TemplatePrototypeId,
    fontNorm: any,
    fontBld: any,
    serifBld: any
  ) {
    if (preset === 'office_project') {
      page.drawText(officeData.orgName, { x: x + 20, y: y + h - 40, size: 14, font: fontBld, color: rgb(0.2, 0.2, 0.2) });
      page.drawText(officeData.deptName, { x: x + 20, y: y + h - 58, size: 10, font: fontNorm, color: rgb(0.4, 0.4, 0.4) });

      page.drawRectangle({ x: x + 20, y: y + h - 140, width: w - 40, height: 60, borderWidth: 1.5, borderColor: rgb(0, 0, 0), color: rgb(0.97, 0.97, 0.97) });
      page.drawText(officeData.projectTitle, { x: x + 36, y: y + h - 114, size: 16, font: fontBld, color: rgb(0, 0, 0) });

      page.drawText(`Classification: ${officeData.confidentiality}`, { x: x + 20, y: y + h - 180, size: 11, font: fontBld, color: rgb(0.8, 0.1, 0.1) });
      page.drawText(`File Ref No: ${officeData.fileRef}`, { x: x + 20, y: y + h - 210, size: 11, font: fontBld, color: rgb(0.1, 0.1, 0.1) });
      page.drawText(`Prepared For: ${officeData.preparedFor}`, { x: x + 20, y: y + h - 235, size: 11, font: fontNorm, color: rgb(0.1, 0.1, 0.1) });
      page.drawText(`Project Lead: ${officeData.projectManager}`, { x: x + 20, y: y + h - 260, size: 11, font: fontNorm, color: rgb(0.1, 0.1, 0.1) });
      page.drawText(`Creation Date: ${officeData.dateCreated}`, { x: x + 20, y: y + h - 285, size: 11, font: fontNorm, color: rgb(0.1, 0.1, 0.1) });
    } else if (preset === 'legal_docket') {
      page.drawText(legalData.courtName, { x: x + 30, y: y + h - 50, size: 15, font: serifBld, color: rgb(0, 0, 0) });
      page.drawText(legalData.jurisdiction, { x: x + 30, y: y + h - 72, size: 11, font: serifBld, color: rgb(0.3, 0.3, 0.3) });
      page.drawText(legalData.suitNumber, { x: x + 30, y: y + h - 110, size: 14, font: fontBld, color: rgb(0.8, 0.1, 0.1) });

      page.drawText(`PLAINTIFF: ${legalData.plaintiff}`, { x: x + 30, y: y + h - 150, size: 13, font: serifBld, color: rgb(0, 0, 0) });
      page.drawText('- VERSUS -', { x: x + 30, y: y + h - 172, size: 11, font: serifBld, color: rgb(0.5, 0.5, 0.5) });
      page.drawText(`DEFENDANT: ${legalData.defendant}`, { x: x + 30, y: y + h - 194, size: 13, font: serifBld, color: rgb(0, 0, 0) });

      page.drawText(legalData.matterTitle, { x: x + 30, y: y + h - 240, size: 11, font: fontNorm, color: rgb(0.2, 0.2, 0.2) });
      page.drawText(`Counsel: ${legalData.counselName}`, { x: x + 30, y: y + h - 280, size: 11, font: fontBld, color: rgb(0, 0, 0) });
    } else {
      page.drawText('FILE COVER & FOLDER TAG', { x: x + 30, y: y + h - 60, size: 18, font: fontBld, color: rgb(0, 0, 0) });
      page.drawText('Official Record Dossier - Generated by LintelPDF', { x: x + 30, y: y + h - 90, size: 11, font: fontNorm, color: rgb(0.4, 0.4, 0.4) });
    }
  };

  return (
    <div className="mx-auto max-w-7xl py-8 px-4 space-y-8">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-neutral-900 via-neutral-850 to-neutral-900 p-6 sm:p-8 text-white shadow-xl border border-neutral-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/15 border border-sky-400/30 px-3 py-1 text-xs font-semibold text-sky-300">
            <Sparkles className="h-3.5 w-3.5 text-sky-400" />
            <span>Universal File & Folder Tag Maker</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
            File & Folder Cover & Tag Maker
          </h1>
          <p className="text-sm text-neutral-300 leading-relaxed">
            Create standard file covers, lever-arch spine inserts, hanging folder tabs, legal dockets, and dual-split admission forms. Print instantly or export pixel-perfect vector PDFs with zero uploads.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={isGeneratingPdf}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-lg hover:from-sky-400 hover:to-blue-500 transition-all cursor-pointer disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download Vector PDF'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-5 py-3 text-xs sm:text-sm font-bold text-white transition-all cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Print Sheet</span>
          </button>
        </div>
      </div>

      {/* Preset Prototypes Selector */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
            <Bookmark className="h-4 w-4 text-sky-600" />
            <span>Select Standard Prototype & Template</span>
          </h2>
          <span className="text-xs text-neutral-500">8 pre-calibrated official standards</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {TEMPLATE_PRESETS.map((preset) => {
            const Icon = preset.icon;
            const isSelected = selectedPreset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePresetSelect(preset.id)}
                className={`flex flex-col items-center text-center p-3 rounded-2xl border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-sky-50 border-sky-600 text-sky-950 shadow-sm ring-2 ring-sky-600/20'
                    : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2 ${
                    isSelected ? 'bg-sky-600 text-white' : 'bg-neutral-100 text-neutral-600'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold line-clamp-2 leading-tight">{preset.name}</span>
                <span className="text-[10px] text-neutral-400 mt-1">{preset.category}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Formatting & Layout Controls Toolbar */}
      <div className="rounded-2xl bg-white p-5 shadow-sm border border-neutral-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-4">
          <div className="flex items-center gap-2">
            <Sliders className="h-5 w-5 text-sky-600" />
            <h3 className="text-sm font-bold text-neutral-900">Customization & Print Controls</h3>
          </div>

          {selectedPreset === 'admission' && (
            <div className="flex items-center gap-2 bg-neutral-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setSameOnBoth(true);
                  setAdm2({ ...adm1 });
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  sameOnBoth ? 'bg-white shadow-sm text-sky-700' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Same Student Both Covers
              </button>
              <button
                type="button"
                onClick={() => setSameOnBoth(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  !sameOnBoth ? 'bg-white shadow-sm text-sky-700' : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                Different Students (2-in-1)
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          {/* Print Mode */}
          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 block">Print Type</label>
            <select
              value={printMode}
              onChange={(e) => setPrintMode(e.target.value as PrintOrientationMode)}
              className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-2.5 py-2 font-medium text-neutral-900 cursor-pointer focus:bg-white"
            >
              <option value="cover">Front Cover Page</option>
              <option value="side">Side / Spine Label</option>
              <option value="combo">Combo (Cover + Spine)</option>
            </select>
          </div>

          {/* Paper Size */}
          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 block">Paper Standard</label>
            <select
              value={paperSize}
              onChange={(e) => setPaperSize(e.target.value as PaperSizeStandard)}
              className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-2.5 py-2 font-medium text-neutral-900 cursor-pointer focus:bg-white"
            >
              <option value="a4">Standard A4 (210×297 mm)</option>
              <option value="letter">US Letter (8.5×11 in)</option>
              <option value="a5_dual">A5 Dual (Half-Sheet)</option>
            </select>
          </div>

          {/* Font Family */}
          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 block">Writing Font</label>
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-2.5 py-2 font-medium text-neutral-900 cursor-pointer focus:bg-white"
            >
              {FONTS_LIST.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>

          {/* Ink Color */}
          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 block">Ink / Text Color</label>
            <select
              value={inkColor}
              onChange={(e) => setInkColor(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-2.5 py-2 font-medium text-neutral-900 cursor-pointer focus:bg-white"
            >
              {INK_COLORS.map((c) => (
                <option key={c.id} value={c.hex}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Header Accent Bar */}
          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 block">Header Accent Bar</label>
            <select
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-full bg-neutral-50 border border-neutral-300 rounded-xl px-2.5 py-2 font-medium text-neutral-900 cursor-pointer focus:bg-white"
            >
              {ACCENT_BAR_COLORS.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {/* Mark Symbol & Bold Toggle */}
          <div className="space-y-1">
            <label className="font-semibold text-neutral-700 block">Tick Symbol & Bold</label>
            <div className="flex items-center gap-2">
              <select
                value={markSymbol}
                onChange={(e) => setMarkSymbol(e.target.value as any)}
                className="w-16 bg-neutral-50 border border-neutral-300 rounded-xl px-2 py-2 font-bold text-neutral-900 cursor-pointer"
              >
                <option value="✓">✓</option>
                <option value="✗">✗</option>
                <option value="•">•</option>
              </select>
              <button
                type="button"
                onClick={() => setIsBold(!isBold)}
                className={`flex-1 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  isBold ? 'bg-sky-600 text-white border-sky-600' : 'bg-neutral-100 text-neutral-700 border-neutral-300'
                }`}
              >
                Bold: {isBold ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Interactive Preview Container */}
      <div className="flex flex-col items-center space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium text-neutral-500">
          <span>Standard Physical Preview</span>
          <span>•</span>
          <span className="font-mono">{paperSize === 'letter' ? '215.9 × 279.4 mm (US Letter)' : '210 × 297 mm (A4)'}</span>
          <span>•</span>
          <span>100% Vector Print Ready</span>
        </div>

        {/* Paper Sheet Preview */}
        <div
          className="bg-white shadow-2xl border border-neutral-300 relative transition-all duration-200 overflow-hidden print:shadow-none print:border-none print:m-0"
          style={{
            width: '210mm',
            minHeight: paperSize === 'letter' ? '279.4mm' : '297mm',
            padding: '12mm 14mm',
          }}
        >
          {/* ===================== 1. ADMISSION PROTOTYPE ===================== */}
          {selectedPreset === 'admission' && (
            <div className="space-y-6">
              {/* Cover 1 (Top Half) */}
              <div className="h-[128mm] p-4 flex flex-col justify-between border-4 border-double border-neutral-900 relative bg-neutral-50/20">
                <div className="text-center">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-neutral-600 mb-1">
                    {adm1.institution}
                  </div>
                  <div className="font-display text-xl sm:text-2xl font-black tracking-wider border-2 border-neutral-900 py-1.5 w-4/5 mx-auto bg-neutral-100 shadow-sm uppercase">
                    {adm1.title}
                  </div>
                </div>

                <div className="space-y-3.5 my-auto">
                  <div>
                    <label className="text-xs font-bold text-neutral-900 block mb-0.5">Student Full Name</label>
                    <input
                      type="text"
                      value={adm1.studentName}
                      onChange={(e) => handleAdm1Change('studentName', e.target.value)}
                      style={{
                        fontFamily: `'${fontFamily}', cursive`,
                        fontSize: `${fontSize}px`,
                        fontWeight: isBold ? 700 : 400,
                        color: inkColor,
                      }}
                      className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-900 block mb-0.5">
                      S/O &nbsp;/&nbsp; D/O <small className="text-neutral-500 font-normal">(tick one &amp; write guardian's name)</small>
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-4 font-bold text-xs">
                        <span
                          className="flex items-center gap-1.5 cursor-pointer"
                          onClick={() => handleAdm1Change('isSo', !adm1.isSo)}
                        >
                          S/O
                          <span
                            className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-base cursor-pointer ${
                              adm1.isSo ? 'bg-sky-100 text-sky-800' : 'bg-white'
                            }`}
                            style={{ fontFamily: `'${fontFamily}', cursive`, color: inkColor }}
                          >
                            {adm1.isSo ? markSymbol : ''}
                          </span>
                        </span>

                        <span
                          className="flex items-center gap-1.5 cursor-pointer"
                          onClick={() => handleAdm1Change('isDo', !adm1.isDo)}
                        >
                          D/O
                          <span
                            className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-base cursor-pointer ${
                              adm1.isDo ? 'bg-sky-100 text-sky-800' : 'bg-white'
                            }`}
                            style={{ fontFamily: `'${fontFamily}', cursive`, color: inkColor }}
                          >
                            {adm1.isDo ? markSymbol : ''}
                          </span>
                        </span>
                      </div>
                      <input
                        type="text"
                        value={adm1.guardianName}
                        onChange={(e) => handleAdm1Change('guardianName', e.target.value)}
                        style={{
                          fontFamily: `'${fontFamily}', cursive`,
                          fontSize: `${fontSize}px`,
                          fontWeight: isBold ? 700 : 400,
                          color: inkColor,
                        }}
                        className="flex-1 border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-900 block mb-0.5">Contact Number</label>
                    <input
                      type="text"
                      value={adm1.contactNumber}
                      onChange={(e) => handleAdm1Change('contactNumber', e.target.value)}
                      style={{
                        fontFamily: `'${fontFamily}', cursive`,
                        fontSize: `${fontSize}px`,
                        fontWeight: isBold ? 700 : 400,
                        color: inkColor,
                      }}
                      className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs font-bold text-neutral-900 block mb-0.5">Class Applying For</label>
                      <input
                        type="text"
                        value={adm1.className}
                        onChange={(e) => handleAdm1Change('className', e.target.value)}
                        style={{
                          fontFamily: `'${fontFamily}', cursive`,
                          fontSize: `${fontSize}px`,
                          fontWeight: isBold ? 700 : 400,
                          color: inkColor,
                        }}
                        className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-900 block mb-0.5">Academic Session</label>
                      <input
                        type="text"
                        value={adm1.sessionYear}
                        onChange={(e) => handleAdm1Change('sessionYear', e.target.value)}
                        style={{
                          fontFamily: `'${fontFamily}', cursive`,
                          fontSize: `${fontSize}px`,
                          fontWeight: isBold ? 700 : 400,
                          color: inkColor,
                        }}
                        className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-neutral-500 border-t border-neutral-300 pt-1 mt-2">
                  <span>OFFICIAL ADMISSION RECORD</span>
                  <span>ROLL NO / FORM ID: {adm1.rollNo}</span>
                </div>
              </div>

              {/* Dashed Center Cut Guide */}
              <div className="relative border-t-2 border-dashed border-neutral-400 my-4 flex items-center justify-center">
                <span className="absolute bg-white px-3 text-[11px] font-bold text-neutral-500 uppercase tracking-widest flex items-center gap-1.5">
                  <Scissors className="h-3.5 w-3.5" />
                  <span>✂ Cut along dashed line to separate dual covers</span>
                </span>
              </div>

              {/* Cover 2 (Bottom Half) */}
              <div className="h-[128mm] p-4 flex flex-col justify-between border-4 border-double border-neutral-900 relative bg-neutral-50/20">
                <div className="text-center">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-neutral-600 mb-1">
                    {sameOnBoth ? adm1.institution : adm2.institution}
                  </div>
                  <div className="font-display text-xl sm:text-2xl font-black tracking-wider border-2 border-neutral-900 py-1.5 w-4/5 mx-auto bg-neutral-100 shadow-sm uppercase">
                    {sameOnBoth ? adm1.title : adm2.title}
                  </div>
                </div>

                <div className="space-y-3.5 my-auto">
                  <div>
                    <label className="text-xs font-bold text-neutral-900 block mb-0.5">Student Full Name</label>
                    <input
                      type="text"
                      value={sameOnBoth ? adm1.studentName : adm2.studentName}
                      onChange={(e) => handleAdm2Change('studentName', e.target.value)}
                      disabled={sameOnBoth}
                      style={{
                        fontFamily: `'${fontFamily}', cursive`,
                        fontSize: `${fontSize}px`,
                        fontWeight: isBold ? 700 : 400,
                        color: inkColor,
                      }}
                      className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-900 block mb-0.5">
                      S/O &nbsp;/&nbsp; D/O <small className="text-neutral-500 font-normal">(tick one &amp; write guardian's name)</small>
                    </label>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-4 font-bold text-xs">
                        <span
                          className={`flex items-center gap-1.5 ${sameOnBoth ? 'opacity-70' : 'cursor-pointer'}`}
                          onClick={() => handleAdm2Change('isSo', !adm2.isSo)}
                        >
                          S/O
                          <span
                            className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-base ${
                              (sameOnBoth ? adm1.isSo : adm2.isSo) ? 'bg-sky-100 text-sky-800' : 'bg-white'
                            }`}
                            style={{ fontFamily: `'${fontFamily}', cursive`, color: inkColor }}
                          >
                            {(sameOnBoth ? adm1.isSo : adm2.isSo) ? markSymbol : ''}
                          </span>
                        </span>

                        <span
                          className={`flex items-center gap-1.5 ${sameOnBoth ? 'opacity-70' : 'cursor-pointer'}`}
                          onClick={() => handleAdm2Change('isDo', !adm2.isDo)}
                        >
                          D/O
                          <span
                            className={`w-6 h-6 border-2 border-neutral-900 flex items-center justify-center font-bold text-base ${
                              (sameOnBoth ? adm1.isDo : adm2.isDo) ? 'bg-sky-100 text-sky-800' : 'bg-white'
                            }`}
                            style={{ fontFamily: `'${fontFamily}', cursive`, color: inkColor }}
                          >
                            {(sameOnBoth ? adm1.isDo : adm2.isDo) ? markSymbol : ''}
                          </span>
                        </span>
                      </div>
                      <input
                        type="text"
                        value={sameOnBoth ? adm1.guardianName : adm2.guardianName}
                        onChange={(e) => handleAdm2Change('guardianName', e.target.value)}
                        disabled={sameOnBoth}
                        style={{
                          fontFamily: `'${fontFamily}', cursive`,
                          fontSize: `${fontSize}px`,
                          fontWeight: isBold ? 700 : 400,
                          color: inkColor,
                        }}
                        className="flex-1 border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-neutral-900 block mb-0.5">Contact Number</label>
                    <input
                      type="text"
                      value={sameOnBoth ? adm1.contactNumber : adm2.contactNumber}
                      onChange={(e) => handleAdm2Change('contactNumber', e.target.value)}
                      disabled={sameOnBoth}
                      style={{
                        fontFamily: `'${fontFamily}', cursive`,
                        fontSize: `${fontSize}px`,
                        fontWeight: isBold ? 700 : 400,
                        color: inkColor,
                      }}
                      className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs font-bold text-neutral-900 block mb-0.5">Class Applying For</label>
                      <input
                        type="text"
                        value={sameOnBoth ? adm1.className : adm2.className}
                        onChange={(e) => handleAdm2Change('className', e.target.value)}
                        disabled={sameOnBoth}
                        style={{
                          fontFamily: `'${fontFamily}', cursive`,
                          fontSize: `${fontSize}px`,
                          fontWeight: isBold ? 700 : 400,
                          color: inkColor,
                        }}
                        className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-neutral-900 block mb-0.5">Academic Session</label>
                      <input
                        type="text"
                        value={sameOnBoth ? adm1.sessionYear : adm2.sessionYear}
                        onChange={(e) => handleAdm2Change('sessionYear', e.target.value)}
                        disabled={sameOnBoth}
                        style={{
                          fontFamily: `'${fontFamily}', cursive`,
                          fontSize: `${fontSize}px`,
                          fontWeight: isBold ? 700 : 400,
                          color: inkColor,
                        }}
                        className="w-full border-b-2 border-neutral-900 bg-transparent outline-none px-2 py-0 transform -rotate-1 focus:bg-sky-50/40"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-neutral-500 border-t border-neutral-300 pt-1 mt-2">
                  <span>OFFICIAL ADMISSION RECORD</span>
                  <span>ROLL NO / FORM ID: {sameOnBoth ? adm1.rollNo : adm2.rollNo}</span>
                </div>
              </div>
            </div>
          )}

          {/* ===================== 2. LEVER ARCH BOX SPINES (4-UP) ===================== */}
          {selectedPreset === 'lever_arch_spines' && (
            <div className="grid grid-cols-4 gap-4 h-[270mm]">
              {spineTags.map((tag, idx) => (
                <div
                  key={idx}
                  className="border-2 border-neutral-900 flex flex-col justify-between bg-white relative shadow-sm"
                >
                  {/* Top Colored Category Band */}
                  <div
                    className="p-3 text-white text-center font-black uppercase text-sm tracking-widest shadow-sm"
                    style={{
                      backgroundColor:
                        idx === 0 ? '#1d4ed8' : idx === 1 ? '#dc2626' : idx === 2 ? '#15803d' : '#d97706',
                    }}
                  >
                    <input
                      type="text"
                      value={tag.vol}
                      onChange={(e) => handleSpineChange(idx, 'vol', e.target.value)}
                      className="w-full text-center font-black bg-transparent outline-none text-white text-base tracking-wider"
                    />
                  </div>

                  {/* Finger Grip Circle Guide */}
                  <div className="mx-auto my-3 w-8 h-8 rounded-full border-2 border-dashed border-neutral-400 flex items-center justify-center text-[9px] text-neutral-400">
                    ⭕
                  </div>

                  {/* Category & Title */}
                  <div className="px-2.5 space-y-2 text-center">
                    <input
                      type="text"
                      value={tag.category}
                      onChange={(e) => handleSpineChange(idx, 'category', e.target.value)}
                      className="w-full text-center text-[10px] font-extrabold uppercase text-neutral-500 bg-transparent outline-none border-b border-transparent focus:border-neutral-300"
                    />
                    <textarea
                      rows={3}
                      value={tag.title}
                      onChange={(e) => handleSpineChange(idx, 'title', e.target.value)}
                      style={{
                        fontFamily: `'${fontFamily}', sans-serif`,
                        color: inkColor,
                        fontWeight: isBold ? 800 : 600,
                      }}
                      className="w-full text-center text-sm uppercase bg-transparent outline-none resize-none leading-tight border-b border-neutral-200 py-1"
                    />
                  </div>

                  {/* Ruled Index Lines for Notes */}
                  <div className="px-3 space-y-3.5 my-3">
                    {[1, 2, 3, 4, 5].map((lineNum) => (
                      <div key={lineNum} className="border-b border-neutral-300 h-4" />
                    ))}
                  </div>

                  {/* Footer Reference Block */}
                  <div className="p-2.5 bg-neutral-100 border-t border-neutral-900 text-center space-y-1">
                    <input
                      type="text"
                      value={tag.code}
                      onChange={(e) => handleSpineChange(idx, 'code', e.target.value)}
                      className="w-full text-center text-[10px] font-mono font-bold text-neutral-900 bg-transparent outline-none"
                    />
                    <input
                      type="text"
                      value={tag.dateRange}
                      onChange={(e) => handleSpineChange(idx, 'dateRange', e.target.value)}
                      className="w-full text-center text-[9px] text-neutral-600 bg-transparent outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ===================== 3. CORPORATE PROJECT DOSSIER COVER ===================== */}
          {selectedPreset === 'office_project' && (
            <div className="h-[270mm] p-8 border-8 border-neutral-900 flex flex-col justify-between bg-white relative">
              <div className="space-y-6">
                {/* Org & Dept */}
                <div className="flex justify-between items-start border-b-2 border-neutral-900 pb-4">
                  <div className="space-y-1">
                    <input
                      type="text"
                      value={officeData.orgName}
                      onChange={(e) => setOfficeData({ ...officeData, orgName: e.target.value })}
                      className="font-black text-lg tracking-wider text-neutral-900 uppercase bg-transparent outline-none w-96"
                    />
                    <input
                      type="text"
                      value={officeData.deptName}
                      onChange={(e) => setOfficeData({ ...officeData, deptName: e.target.value })}
                      className="text-xs font-semibold text-neutral-500 uppercase bg-transparent outline-none w-96 block"
                    />
                  </div>
                  <span className="px-3 py-1 bg-neutral-900 text-white font-mono text-xs font-bold tracking-widest uppercase">
                    FILE DOSSIER
                  </span>
                </div>

                {/* Confidentiality Tag */}
                <div className="text-center py-2 bg-red-50 border-2 border-red-600">
                  <input
                    type="text"
                    value={officeData.confidentiality}
                    onChange={(e) => setOfficeData({ ...officeData, confidentiality: e.target.value })}
                    className="w-full text-center font-black text-xs text-red-700 tracking-widest uppercase bg-transparent outline-none"
                  />
                </div>

                {/* Main Project Title Block */}
                <div className="py-8 px-6 bg-neutral-50 border-2 border-neutral-900 shadow-sm text-center space-y-2">
                  <span className="text-[11px] font-bold text-neutral-400 tracking-widest uppercase block">
                    PROJECT TITLE &amp; CODE
                  </span>
                  <textarea
                    rows={2}
                    value={officeData.projectTitle}
                    onChange={(e) => setOfficeData({ ...officeData, projectTitle: e.target.value })}
                    style={{
                      fontFamily: `'${fontFamily}', sans-serif`,
                      color: inkColor,
                      fontWeight: isBold ? 900 : 700,
                    }}
                    className="w-full text-center text-2xl font-black uppercase bg-transparent outline-none resize-none leading-snug"
                  />
                  <input
                    type="text"
                    value={officeData.fileRef}
                    onChange={(e) => setOfficeData({ ...officeData, fileRef: e.target.value })}
                    className="w-full text-center font-mono text-xs font-bold text-neutral-600 bg-transparent outline-none"
                  />
                </div>

                {/* Metadata Fields Grid */}
                <div className="grid grid-cols-2 gap-4 border border-neutral-300 p-4 bg-neutral-50/50">
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-neutral-500 uppercase">Prepared For</label>
                    <input
                      type="text"
                      value={officeData.preparedFor}
                      onChange={(e) => setOfficeData({ ...officeData, preparedFor: e.target.value })}
                      className="w-full font-bold text-sm text-neutral-900 bg-transparent outline-none border-b border-neutral-300 pb-0.5"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-neutral-500 uppercase">Project Manager</label>
                    <input
                      type="text"
                      value={officeData.projectManager}
                      onChange={(e) => setOfficeData({ ...officeData, projectManager: e.target.value })}
                      className="w-full font-bold text-sm text-neutral-900 bg-transparent outline-none border-b border-neutral-300 pb-0.5"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-neutral-500 uppercase">Date Created</label>
                    <input
                      type="text"
                      value={officeData.dateCreated}
                      onChange={(e) => setOfficeData({ ...officeData, dateCreated: e.target.value })}
                      className="w-full font-bold text-sm text-neutral-900 bg-transparent outline-none border-b border-neutral-300 pb-0.5"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-bold text-neutral-500 uppercase">Retention Schedule</label>
                    <input
                      type="text"
                      value={officeData.retentionUntil}
                      onChange={(e) => setOfficeData({ ...officeData, retentionUntil: e.target.value })}
                      className="w-full font-bold text-sm text-neutral-900 bg-transparent outline-none border-b border-neutral-300 pb-0.5"
                    />
                  </div>
                </div>

                {/* Summary Notes */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-neutral-500 uppercase">Scope &amp; Abstract</label>
                  <textarea
                    rows={3}
                    value={officeData.summaryNotes}
                    onChange={(e) => setOfficeData({ ...officeData, summaryNotes: e.target.value })}
                    className="w-full text-xs text-neutral-700 bg-transparent outline-none border border-neutral-300 p-2.5 rounded-none leading-relaxed"
                  />
                </div>
              </div>

              {/* Security Tag Footer */}
              <div className="pt-4 border-t-2 border-neutral-900 flex justify-between items-center text-[10px] text-neutral-500 font-mono">
                <span>SOC2 ENCRYPTED · ZERO-UPLOAD LOCAL PROCESSING</span>
                <span>ORIGINAL ARCHIVAL COPY</span>
              </div>
            </div>
          )}

          {/* ===================== 4. COMBO: FRONT COVER + MATCHING SIDE SPINE ===================== */}
          {selectedPreset === 'combo_binder' && (
            <div className="flex gap-4 h-[270mm]">
              {/* Front Cover (Left / 70% width) */}
              <div className="flex-1 border-4 border-neutral-900 p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="text-center border-b-2 border-neutral-900 pb-3">
                    <span className="text-xs font-mono font-bold tracking-widest text-neutral-500">
                      OFFICE MASTER FILE
                    </span>
                    <h3 className="font-display text-2xl font-black text-neutral-900 uppercase">
                      CLIENT DOSSIER &amp; CONTRACTS
                    </h3>
                  </div>

                  <div className="space-y-3">
                    <div className="border border-neutral-300 p-3 bg-neutral-50">
                      <span className="text-[10px] font-bold text-neutral-500 uppercase block">Client Name</span>
                      <span className="font-bold text-base text-neutral-900">Vertex Global Technologies</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="border border-neutral-300 p-2 bg-neutral-50">
                        <span className="text-[10px] font-bold text-neutral-500 uppercase block">Account No.</span>
                        <span className="font-mono text-xs font-bold text-neutral-900">ACC-904-B</span>
                      </div>
                      <div className="border border-neutral-300 p-2 bg-neutral-50">
                        <span className="text-[10px] font-bold text-neutral-500 uppercase block">Session</span>
                        <span className="font-bold text-xs text-neutral-900">2026 - 2027</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-neutral-400 pt-2 text-[10px] text-neutral-500 text-center">
                  Fits standard front display sleeve on A4 presentation binders.
                </div>
              </div>

              {/* Dashed Cut Guide */}
              <div className="border-r-2 border-dashed border-neutral-400 relative flex items-center justify-center">
                <span className="absolute -rotate-90 bg-white px-2 text-[10px] text-neutral-500 font-bold whitespace-nowrap">
                  ✂ Cut along dashed line to separate spine
                </span>
              </div>

              {/* Side Spine Label (Right / 25% width) */}
              <div className="w-20 border-2 border-neutral-900 flex flex-col justify-between text-center bg-white">
                <div className="bg-sky-600 text-white p-2 font-black text-xs">VOL. 01</div>
                <div className="p-2 space-y-4">
                  <span className="text-[9px] font-bold text-neutral-400 uppercase block">BINDER SPINE</span>
                  <div className="text-xs font-black uppercase text-neutral-900 [writing-mode:vertical-rl] rotate-180 mx-auto tracking-wider my-4">
                    CLIENT DOSSIER 2026
                  </div>
                </div>
                <div className="p-1.5 bg-neutral-100 border-t border-neutral-900 text-[9px] font-mono font-bold">
                  REF-2026
                </div>
              </div>
            </div>
          )}

          {/* ===================== 5. LEGAL CASE BRIEF & DOCKET ===================== */}
          {selectedPreset === 'legal_docket' && (
            <div className="h-[270mm] p-8 border-4 border-neutral-900 flex flex-col justify-between bg-neutral-50/10">
              <div className="space-y-6">
                <div className="text-center border-b-2 border-neutral-900 pb-4">
                  <input
                    type="text"
                    value={legalData.courtName}
                    onChange={(e) => setLegalData({ ...legalData, courtName: e.target.value })}
                    className="w-full text-center font-serif text-lg font-bold text-neutral-900 tracking-wider uppercase bg-transparent outline-none"
                  />
                  <input
                    type="text"
                    value={legalData.jurisdiction}
                    onChange={(e) => setLegalData({ ...legalData, jurisdiction: e.target.value })}
                    className="w-full text-center font-serif text-xs font-semibold text-neutral-600 tracking-widest uppercase bg-transparent outline-none"
                  />
                </div>

                <div className="text-center py-2 bg-neutral-100 border border-neutral-900">
                  <input
                    type="text"
                    value={legalData.suitNumber}
                    onChange={(e) => setLegalData({ ...legalData, suitNumber: e.target.value })}
                    className="w-full text-center font-mono text-sm font-bold text-red-700 tracking-widest uppercase bg-transparent outline-none"
                  />
                </div>

                {/* Plaintiff vs Defendant */}
                <div className="py-4 px-6 border-2 border-neutral-900 space-y-3 bg-white">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-neutral-500 uppercase">Plaintiff / Petitioner:</span>
                    <input
                      type="text"
                      value={legalData.plaintiff}
                      onChange={(e) => setLegalData({ ...legalData, plaintiff: e.target.value })}
                      className="font-serif font-bold text-base text-neutral-900 text-right bg-transparent outline-none flex-1 ml-4"
                    />
                  </div>

                  <div className="text-center font-serif font-black text-sm tracking-widest text-neutral-400">
                    - VERSUS -
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-neutral-500 uppercase">Defendant / Respondent:</span>
                    <input
                      type="text"
                      value={legalData.defendant}
                      onChange={(e) => setLegalData({ ...legalData, defendant: e.target.value })}
                      className="font-serif font-bold text-base text-neutral-900 text-right bg-transparent outline-none flex-1 ml-4"
                    />
                  </div>
                </div>

                {/* Matter */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-neutral-500 uppercase">Title of Action / Matter</label>
                  <textarea
                    rows={2}
                    value={legalData.matterTitle}
                    onChange={(e) => setLegalData({ ...legalData, matterTitle: e.target.value })}
                    className="w-full font-serif text-xs font-semibold text-neutral-800 bg-neutral-50 border border-neutral-300 p-2.5 resize-none leading-relaxed"
                  />
                </div>

                {/* Counsel & Dates */}
                <div className="grid grid-cols-2 gap-4 border border-neutral-300 p-3 bg-neutral-50/50">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Advocate / Counsel</label>
                    <input
                      type="text"
                      value={legalData.counselName}
                      onChange={(e) => setLegalData({ ...legalData, counselName: e.target.value })}
                      className="w-full font-serif font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-300"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Next Hearing Date</label>
                    <input
                      type="text"
                      value={legalData.hearingDate}
                      onChange={(e) => setLegalData({ ...legalData, hearingDate: e.target.value })}
                      className="w-full font-serif font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-300"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t-2 border-neutral-900 text-[10px] font-serif text-neutral-600">
                <span>CONFIDENTIAL ATTORNEY-CLIENT PRIVILEGED DOCKET</span>
                <span>ORIGINAL COURT BRIEF</span>
              </div>
            </div>
          )}

          {/* ===================== 6. MEDICAL RECORD COVER ===================== */}
          {selectedPreset === 'medical_patient' && (
            <div className="h-[270mm] p-8 border-4 border-blue-900 flex flex-col justify-between bg-white">
              <div className="space-y-6">
                <div className="flex justify-between items-start border-b-2 border-blue-900 pb-4">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest block">
                      CLINICAL ARCHIVE
                    </span>
                    <input
                      type="text"
                      value={medicalData.hospitalName}
                      onChange={(e) => setMedicalData({ ...medicalData, hospitalName: e.target.value })}
                      className="font-black text-xl text-neutral-900 uppercase bg-transparent outline-none w-96"
                    />
                  </div>
                  <div className="px-3 py-1 bg-red-600 text-white font-black text-sm rounded-lg">
                    {medicalData.bloodGroup}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-2 border-neutral-900 p-4 bg-blue-50/30">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">Patient Full Name</label>
                    <input
                      type="text"
                      value={medicalData.patientName}
                      onChange={(e) => setMedicalData({ ...medicalData, patientName: e.target.value })}
                      className="w-full font-black text-lg text-neutral-900 bg-transparent outline-none border-b border-neutral-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">MRN / Patient ID</label>
                    <input
                      type="text"
                      value={medicalData.patientId}
                      onChange={(e) => setMedicalData({ ...medicalData, patientId: e.target.value })}
                      className="w-full font-mono font-bold text-base text-blue-900 bg-transparent outline-none border-b border-neutral-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">Age / Gender</label>
                    <input
                      type="text"
                      value={medicalData.ageGender}
                      onChange={(e) => setMedicalData({ ...medicalData, ageGender: e.target.value })}
                      className="w-full font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-400"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-neutral-500 uppercase">Ward / Room</label>
                    <input
                      type="text"
                      value={medicalData.wardRoom}
                      onChange={(e) => setMedicalData({ ...medicalData, wardRoom: e.target.value })}
                      className="w-full font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-400"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-neutral-500 uppercase">Attending / Consultant Doctor</label>
                  <input
                    type="text"
                    value={medicalData.consultant}
                    onChange={(e) => setMedicalData({ ...medicalData, consultant: e.target.value })}
                    className="w-full font-bold text-sm text-neutral-900 bg-transparent outline-none border-b-2 border-neutral-900 pb-1"
                  />
                </div>

                <div className="space-y-1 bg-red-50 border border-red-300 p-3">
                  <label className="text-[10px] font-bold text-red-700 uppercase block">Known Drug Allergies &amp; Alerts</label>
                  <input
                    type="text"
                    value={medicalData.allergies}
                    onChange={(e) => setMedicalData({ ...medicalData, allergies: e.target.value })}
                    className="w-full font-bold text-xs text-red-900 bg-transparent outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t-2 border-blue-900 text-[10px] text-neutral-500">
                <span>STRICTLY CONFIDENTIAL MEDICAL DOSSIER</span>
                <span>HIPAA / GDPR PRIVACY COMPLIANT</span>
              </div>
            </div>
          )}

          {/* ===================== 7. ACCOUNTING & TAX AUDIT ===================== */}
          {selectedPreset === 'accounting_audit' && (
            <div className="h-[270mm] p-8 border-4 border-emerald-900 flex flex-col justify-between bg-white">
              <div className="space-y-6">
                <div className="text-center border-b-4 border-emerald-900 pb-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                    AUDIT &amp; TAX COMPLIANCE BINDER
                  </span>
                  <input
                    type="text"
                    value={auditData.companyName}
                    onChange={(e) => setAuditData({ ...auditData, companyName: e.target.value })}
                    className="w-full text-center font-black text-2xl text-neutral-900 uppercase bg-transparent outline-none mt-1"
                  />
                  <input
                    type="text"
                    value={auditData.fiscalYear}
                    onChange={(e) => setAuditData({ ...auditData, fiscalYear: e.target.value })}
                    className="w-full text-center font-bold text-sm text-emerald-700 uppercase bg-transparent outline-none"
                  />
                </div>

                <div className="p-4 bg-emerald-50 border-2 border-emerald-800 text-center space-y-1">
                  <span className="text-[10px] font-bold text-emerald-800 uppercase block">PRIMARY LEDGER CATEGORY</span>
                  <input
                    type="text"
                    value={auditData.ledgerName}
                    onChange={(e) => setAuditData({ ...auditData, ledgerName: e.target.value })}
                    className="w-full text-center font-black text-lg text-neutral-900 uppercase bg-transparent outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 border border-neutral-300 p-4">
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Voucher Range</label>
                    <input
                      type="text"
                      value={auditData.voucherRange}
                      onChange={(e) => setAuditData({ ...auditData, voucherRange: e.target.value })}
                      className="w-full font-mono font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-300"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Shelf / Archival Box</label>
                    <input
                      type="text"
                      value={auditData.boxLocation}
                      onChange={(e) => setAuditData({ ...auditData, boxLocation: e.target.value })}
                      className="w-full font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-300"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Prepared By</label>
                    <input
                      type="text"
                      value={auditData.accountant}
                      onChange={(e) => setAuditData({ ...auditData, accountant: e.target.value })}
                      className="w-full font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-300"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-neutral-500 uppercase block">Auditor Verified</label>
                    <input
                      type="text"
                      value={auditData.auditorApproved}
                      onChange={(e) => setAuditData({ ...auditData, auditorApproved: e.target.value })}
                      className="w-full font-bold text-xs text-neutral-900 bg-transparent outline-none border-b border-neutral-300"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t-2 border-emerald-900 text-[10px] text-neutral-500">
                <span>OFFICIAL TAX AUDIT DOSSIER</span>
                <span>APPROVED RETENTION SPECIFICATION</span>
              </div>
            </div>
          )}

          {/* ===================== 8. HANGING FOLDER TABS (8-UP) ===================== */}
          {selectedPreset === 'hanging_tabs' && (
            <div className="grid grid-cols-2 gap-4 h-[270mm]">
              {hangingTabs.map((tab, idx) => (
                <div
                  key={idx}
                  className="border-2 border-neutral-900 p-3 bg-white flex flex-col justify-between h-[32mm] shadow-sm"
                >
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-1">
                    <span className="w-3 h-3 rounded-full bg-sky-600 inline-block" />
                    <input
                      type="text"
                      value={tab.code}
                      onChange={(e) => handleHangingTabChange(idx, 'code', e.target.value)}
                      className="text-right font-mono font-bold text-xs text-neutral-500 bg-transparent outline-none w-20"
                    />
                  </div>
                  <input
                    type="text"
                    value={tab.title}
                    onChange={(e) => handleHangingTabChange(idx, 'title', e.target.value)}
                    style={{
                      fontFamily: `'${fontFamily}', sans-serif`,
                      color: inkColor,
                      fontWeight: isBold ? 800 : 600,
                    }}
                    className="w-full font-black text-sm uppercase bg-transparent outline-none text-center"
                  />
                  <div className="border-t border-dashed border-neutral-300 pt-0.5 text-[8px] text-neutral-400 text-center uppercase tracking-widest">
                    ✂ FOLD / SLIDE INTO SUSPENSION TAB
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Security & Feature Guarantees */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-neutral-200 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-neutral-900">100% Client-Side Local Generation</h4>
            <p className="text-xs text-neutral-500">Student names, legal dockets, and confidential records never touch any remote server.</p>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-neutral-200 flex items-start gap-3">
          <Printer className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-neutral-900">Standard Office Dimensions</h4>
            <p className="text-xs text-neutral-500">Calibrated for A4, Letter, dual half-sheets, 80mm lever arch spines, and 50mm binder rings.</p>
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-neutral-200 flex items-start gap-3">
          <CheckSquare className="h-5 w-5 text-purple-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-neutral-900">Authentic Handwriting &amp; Ticks</h4>
            <p className="text-xs text-neutral-500">Choose from 9 pen fonts, real blue ink styling, and clickable S/O &amp; D/O checkboxes.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
