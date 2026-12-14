import type { ProductionItem } from '../entities/orders/production-order';

/** One page of a model passport as an image, printed on its own A4 page. */
export interface PassportPage {
  url: string;
}

/** A model passport ready for the print: the name on the sheet and its pages. */
export interface SheetPassport {
  /** «ВЕРДЕ 246-247» from «ВЕРДЕ 246-247 — паспорт моделі.pdf». */
  name: string;
  pages: PassportPage[];
}

/**
 * Where the passport of an item comes from: null when the model has none or it could not be read. The print only
 * asks this port; the order page gives it the passports loaded for the preview.
 */
export type PassportPagesSource = (item: ProductionItem) => SheetPassport | null;

/** The plain print: no passports. */
export const noPassportPages: PassportPagesSource = () => null;

/** The file name without «.pdf» and the « — паспорт моделі» tail of the library files. */
export const passportName = (fileName: string) =>
  fileName
    .replace(/\.pdf$/i, '')
    .replace(/\s*[—–-]\s*паспорт\s+моделі$/i, '')
    .trim() || fileName;

/** The line of the sheet before the passport pages, as on the workshop sample. */
export const passportCaption = (passport: SheetPassport) =>
  `Паспорт моделі: ${passport.name} · ${passport.pages.length} стор.`;

/** The line of the sheet and of the preview when the model has no passport: the task still prints. */
export const missingPassportText = (item: Pick<ProductionItem, 'modelName' | 'modelCode'>) =>
  `Для моделі «${item.modelName}»${item.modelCode ? ` (${item.modelCode})` : ''} немає паспорта.`;

/** The passport of an item as the order passports list gives it, before its PDF is read. */
export interface ItemPassportInfo {
  itemId: number;
  position: number;
  modelCode: string | null;
  modelName: string;
  hasPassport: boolean;
  fileName: string | null;
  pageCount: number | null;
}
