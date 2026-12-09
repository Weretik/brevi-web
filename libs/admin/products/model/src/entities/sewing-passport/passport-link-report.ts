/** What auto-link did with one file (CAT-020 R-09). */
export type PassportLinkStatus = 'linked' | 'alreadyLinked' | 'notMatched';

export const passportLinkStatuses: readonly PassportLinkStatus[] = [
  'linked',
  'alreadyLinked',
  'notMatched',
];

/** Why a file was not linked. */
export type PassportLinkReason =
  | 'noArticleNumbers'
  | 'articlesNotFound'
  | 'articlesOfDifferentModels'
  | 'modelHasOtherPassport'
  | 'notADocument'
  | 'fileNotFound';

const reasonTexts: Record<PassportLinkReason, string> = {
  noArticleNumbers: 'У назві немає артикулів',
  articlesNotFound: 'Артикули не знайдено в жодній моделі',
  articlesOfDifferentModels: 'Артикули з різних моделей',
  modelHasOtherPassport: 'У моделі вже є інший паспорт',
  notADocument: 'Файл не PDF',
  fileNotFound: 'Файл не знайдено',
};

export const passportLinkReasons = Object.keys(reasonTexts) as readonly PassportLinkReason[];

/** The reason in plain Ukrainian; a reason this Admin does not know yet gets a general text. */
export function passportLinkReasonText(reason: PassportLinkReason | null): string {
  return reason ? reasonTexts[reason] : 'Не вдалося прив’язати';
}

export interface PassportLinkResult {
  mediaFileId: number;
  fileName: string;
  status: PassportLinkStatus;
  reason: PassportLinkReason | null;
  /** The model the article numbers point to, when one was found. */
  productId: number | null;
  modelCode: string | null;
  modelName: string | null;
}

export interface PassportLinkReport {
  files: PassportLinkResult[];
  linked: number;
  alreadyLinked: number;
  notMatched: number;
}
