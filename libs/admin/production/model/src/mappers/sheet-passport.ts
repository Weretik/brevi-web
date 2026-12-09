import type { ProductionItem } from '../entities/orders/production-order';

/** One page of a model passport: an image, or a PDF the browser prints as it can. */
export interface PassportPage {
  url: string;
  kind: 'image' | 'pdf';
}

/**
 * Where the passport pages of an item come from: null when the model has no passport. The print only asks this
 * port, so a new data source (the model passport field) is wired by giving the page another source.
 */
export type PassportPagesSource = (item: ProductionItem) => PassportPage[] | null;

/** Until the API has the passport field: no model has a passport. */
export const noPassportPages: PassportPagesSource = () => null;

export const anyPassport = (items: ProductionItem[], source: PassportPagesSource) =>
  items.some((item) => (source(item)?.length ?? 0) > 0);
