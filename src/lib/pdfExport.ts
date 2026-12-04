import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';

/**
 * Exports the Official IEEE CS PUSBC A4 Pad DOM node into a crisp, high-DPI A4 PDF file.
 * Uses html-to-image (SVG foreignObject) + jsPDF so Tailwind v4 CSS and vector SVGs render cleanly.
 */
export async function downloadOfficialPadPdf(
  element: HTMLElement,
  filename: string
): Promise<void> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/_+/g, '_');

  const dataUrl = await toPng(element, {
    pixelRatio: 2.2,
    cacheBust: true,
    skipFonts: true,
    backgroundColor: '#ffffff',
    width: 794,
    height: 1123,
    style: {
      transform: 'scale(1)',
      transformOrigin: 'top left',
      width: '794px',
      height: '1123px',
    },
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
  pdf.save(safeName.endsWith('.pdf') ? safeName : `${safeName}.pdf`);
}
