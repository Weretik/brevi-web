/// <reference types="vite/client" />
import type { PassportPage } from '@admin/production/model';

/** About 144 dpi on A4: sharp on paper, a data URL of a few hundred kilobytes a page. */
const RENDER_SCALE = 2;

/**
 * The pages of a passport PDF as PNG images, so the browser prints each on its own A4 page (a PDF in an `<object>`
 * does not print reliably). PDF.js and its worker load only when a passport is printed.
 */
export async function renderPassportPages(pdf: Blob): Promise<PassportPage[]> {
  const [{ getDocument, GlobalWorkerOptions }, worker] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  GlobalWorkerOptions.workerSrc = worker.default;
  const loading = getDocument({ data: new Uint8Array(await pdf.arrayBuffer()) });
  try {
    const document = await loading.promise;
    const pages: PassportPage[] = [];
    for (let number = 1; number <= document.numPages; number += 1) {
      const page = await document.getPage(number);
      const viewport = page.getViewport({ scale: RENDER_SCALE });
      const canvas = window.document.createElement('canvas');
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      await page.render({ canvas, viewport }).promise;
      pages.push({ url: canvas.toDataURL('image/png') });
      page.cleanup();
    }
    return pages;
  } finally {
    await loading.destroy();
  }
}
