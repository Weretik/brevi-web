import { defaultDueDate } from './order-create-dates';
import {
  emptyItemApplication,
  createProductionItemFormValues,
} from '../../orders/production-item-form';

import type {
  ProductionQuoteDraft,
  ProductionQuoteDraftItem,
} from '../../../entities/orders/production-order-inputs';
import type { ProductionItemFormValues } from '../../orders/production-item-form';

/** A КП item in the create form: whether the manager added it to the task and what was filled in for it. */
export interface CreateOrderLine {
  quoteItemId: number;
  /** Added with «Додати товар»; the task holds only these. */
  include: boolean;
  optionId: number | null;
  values: ProductionItemFormValues;
  /** «Розміри» files; uploaded after the order is created. */
  sizeFiles: File[];
  /** Any other files of this item; uploaded after the order is created. */
  extraFiles: File[];
}

/** One application by default: the first embroidery of the КП, else an empty one. */
function defaultApplication(draft: ProductionQuoteDraft) {
  const first = draft.embroideries[0]?.calculation;
  return first
    ? {
        ...emptyItemApplication(),
        description: first.name,
        embroidery: { id: first.id, number: first.number, name: first.name },
      }
    : emptyItemApplication();
}

/** An item of the КП as it stands before it is added: «Готово до» is the default, the single fabric is picked. */
export function createOrderLine(
  draft: ProductionQuoteDraft,
  item: ProductionQuoteDraftItem,
  today: string,
): CreateOrderLine {
  return {
    quoteItemId: item.quoteItemId,
    include: false,
    optionId: item.options.length === 1 ? item.options[0].optionId : null,
    values: {
      ...createProductionItemFormValues(null, defaultDueDate(today)),
      applications: [defaultApplication(draft)],
    },
    sizeFiles: [],
    extraFiles: [],
  };
}

/** «Додати товар»: the item joins the task after the ones already added. */
export function addOrderLine(
  lines: readonly CreateOrderLine[],
  quoteItemId: number,
): CreateOrderLine[] {
  const added = lines.find((line) => line.quoteItemId === quoteItemId);
  if (!added || added.include) return [...lines];
  return [...lines.filter((line) => line !== added), { ...added, include: true }];
}

/** Takes the item out of the task; what was typed for it goes, the КП is not touched. */
export const removeOrderLine = (
  lines: readonly CreateOrderLine[],
  fresh: CreateOrderLine,
): CreateOrderLine[] =>
  lines.map((line) => (line.quoteItemId === fresh.quoteItemId ? fresh : line));

/** The lines that make up the task, in the order they were added. */
export const addedLines = (lines: readonly CreateOrderLine[]) =>
  lines.filter((line) => line.include);
