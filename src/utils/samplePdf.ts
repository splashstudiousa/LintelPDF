import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

interface SampleSpec {
  fileName: string;
  title: string;
  pages: number;
  accentRgb: [number, number, number];
}

export async function generateSamplePdfFiles(specs: SampleSpec[]): Promise<File[]> {
  const files: File[] = [];

  for (const spec of specs) {
    const doc = await PDFDocument.create();
    const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
    const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

    for (let i = 1; i <= spec.pages; i++) {
      const page = doc.addPage([595, 842]); // A4 portrait
      const { width, height } = page.getSize();

      // Clean white background
      page.drawRectangle({
        x: 0,
        y: 0,
        width,
        height,
        color: rgb(1, 1, 1),
      });

      // Top accent rule
      page.drawRectangle({
        x: 48,
        y: height - 70,
        width: width - 96,
        height: 4,
        color: rgb(spec.accentRgb[0], spec.accentRgb[1], spec.accentRgb[2]),
      });

      // Document title
      page.drawText(spec.title, {
        x: 48,
        y: height - 110,
        size: 22,
        font: fontBold,
        color: rgb(0.07, 0.09, 0.15),
      });

      page.drawText(`Sample Section ${i} of ${spec.pages}`, {
        x: 48,
        y: height - 140,
        size: 13,
        font: fontRegular,
        color: rgb(0.42, 0.45, 0.5),
      });

      // Visual geometric blocks to also make compression measurable
      page.drawRectangle({
        x: 48,
        y: height - 340,
        width: width - 96,
        height: 160,
        color: rgb(0.96, 0.96, 0.95),
        borderColor: rgb(0.85, 0.86, 0.88),
        borderWidth: 1,
      });

      page.drawCircle({
        x: 130,
        y: height - 260,
        size: 44,
        color: rgb(spec.accentRgb[0], spec.accentRgb[1], spec.accentRgb[2]),
      });

      page.drawText(`Page ${i}`, {
        x: 200,
        y: height - 252,
        size: 28,
        font: fontBold,
        color: rgb(0.1, 0.12, 0.18),
      });

      page.drawText('Processed 100% locally in your browser with LintelPDF.', {
        x: 200,
        y: height - 282,
        size: 11,
        font: fontRegular,
        color: rgb(0.35, 0.38, 0.44),
      });

      // Sample body lines
      const lines = [
        'This generated PDF document demonstrates client-side merging, page range',
        'splitting, and quality-balanced PDF compression without server uploads.',
        'All page transformations execute directly inside browser memory.',
      ];

      lines.forEach((line, idx) => {
        page.drawText(line, {
          x: 48,
          y: height - 400 - idx * 22,
          size: 12,
          font: fontRegular,
          color: rgb(0.2, 0.23, 0.28),
        });
      });

      // Footer
      page.drawText(`${spec.fileName} · Page ${i}`, {
        x: 48,
        y: 44,
        size: 10,
        font: fontRegular,
        color: rgb(0.55, 0.58, 0.62),
      });
    }

    const bytes = await doc.save();
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
    files.push(new File([blob], spec.fileName, { type: 'application/pdf' }));
  }

  return files;
}
