import { UserImportedMaterial } from '../math/types';

const IMPORT_STORAGE_KEY = 'mathematics_lab_imported_materials_v2';

export function loadImportedMaterials(): UserImportedMaterial[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(IMPORT_STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as UserImportedMaterial[];
  } catch {
    return [];
  }
}

export function saveImportedMaterials(items: UserImportedMaterial[]): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(IMPORT_STORAGE_KEY, JSON.stringify(items));
    }
  } catch {
    // Handle storage limit gracefully by trimming image previews if needed
    try {
      const stripped = items.map((item) => ({ ...item, imageDataUrl: undefined }));
      window.localStorage.setItem(IMPORT_STORAGE_KEY, JSON.stringify(stripped));
    } catch {
      // Ignore unrecoverable quota error
    }
  }
}

/**
 * Extracts raw text from a user-uploaded PDF file locally in the browser using pdfjs-dist.
 * Never assumes mathematical notation is parsed error-free; the student verifies extracted text.
 */
export async function extractPdfTextLocally(file: File): Promise<string> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
  ).toString();

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: buffer });
  const pdf = await loadingTask.promise;

  const pages: string[] = [];
  const maxPages = Math.min(pdf.numPages, 15);
  for (let p = 1; p <= maxPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pages.push(`[Page ${p}]\n${strings.join(' ')}`);
  }
  return pages.join('\n\n') || 'No selectable text detected (scanned PDF — transcribe or verify manually below).';
}
