import type { DealFormLine } from './deal-form';
import type { DealLine } from '../entities/deal';

let lineSeed = 0;

const nextKey = () => {
  lineSeed += 1;
  return `line-${lineSeed}`;
};

/** «Додати разовий товар» (правка 24): name, quantity and price typed by hand; no code. */
export function emptyDealLine(): DealFormLine {
  return { key: nextKey(), kind: 'custom', title: '', sku: '', quantity: '', price: '' };
}

/** A product picked from the catalogue or from a КП: what it is comes from there. */
export interface DealProductChoice {
  name: string;
  code: string | null;
}

/**
 * A product of the catalogue or of the client's КП (правка 24): its name and code are fixed; the
 * quantity and the price are always typed by hand, even when the КП has them.
 */
export function productDealLine(product: DealProductChoice): DealFormLine {
  return {
    key: nextKey(),
    kind: 'catalog',
    title: product.name,
    sku: product.code ?? '',
    quantity: '',
    price: '',
  };
}

/** A saved line: one with a code came from the catalogue, one without is a one-off product. */
export function savedDealLine(line: DealLine): DealFormLine {
  return {
    key: nextKey(),
    kind: line.sku ? 'catalog' : 'custom',
    title: line.title,
    sku: line.sku ?? '',
    quantity: String(line.quantity),
    price: String(line.price),
  };
}
