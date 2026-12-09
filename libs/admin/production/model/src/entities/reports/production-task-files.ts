import type { ProductionFileKind } from '../orders/production-tracking';

/** «Фото» (pictures) or «Документи» (every other file) of «Файли виробничих завдань». */
export type ProductionTaskFileType = 'image' | 'document';

export const productionTaskFileTypeLabels: Record<ProductionTaskFileType, string> = {
  image: 'Фото',
  document: 'Документи',
};

/** A file of a production task as «Медіатека › Файли виробничих завдань» lists it (CAT-020, 2026-12-09). */
export interface ProductionTaskFile {
  id: number;
  orderId: number;
  orderNumber: number;
  /** Null for a file of the whole task. */
  itemId: number | null;
  itemPosition: number | null;
  itemName: string | null;
  kind: ProductionFileKind;
  name: string;
  contentType: string;
  bytes: number;
  /** The CDN or old Google Drive address: opens or downloads any file. */
  url: string;
  isImage: boolean;
  /** A PDF or a picture the viewer reads through the API. */
  isViewable: boolean;
  /** A Google Drive link moved from the old «Цех». */
  isOldLink: boolean;
  createdByName: string;
  createdAt: string;
}

export interface ProductionTaskFilePage {
  page: number;
  pageSize: number;
  total: number;
  items: ProductionTaskFile[];
}

export interface ProductionTaskFileQuery {
  /** File name words or a task number such as «Ц-00012». */
  search: string;
  type: ProductionTaskFileType | null;
  page: number;
  pageSize: number;
}
