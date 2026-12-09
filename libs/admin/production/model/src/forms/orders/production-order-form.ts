import {
  createProductionItemFormValues,
  emptyItemApplication,
  parseMoney,
  productionItemDetails,
  validateProductionItem,
} from './production-item-form';
import { defaultDueDate, noEditedFields } from '../order-create/order-create-bulk';

import type { ProductionItemErrors, ProductionItemFormValues } from './production-item-form';
import type { ProductionOrder, ReportPriceTier } from '../../entities/orders/production-order';
import type {
  CreateProductionOrderBody,
  ProductionItemDetails,
  ProductionQuoteDraft,
  UpdateProductionOrderBody,
} from '../../entities/orders/production-order-inputs';
import type { BulkValues, EditedFields } from '../order-create/order-create-bulk';

export interface ProductionOrderHeaderValues {
  clientName: string;
  orderDate: string;
  comment: string;
}

export type ProductionOrderHeaderErrors = Partial<Record<'clientName' | 'orderDate', string>>;

/** A КП item in the create form: whether it goes to the workshop and in which fabric. */
export interface CreateOrderLine {
  quoteItemId: number;
  include: boolean;
  optionId: number | null;
  values: ProductionItemFormValues;
  /** «Готово до» and the colour the manager typed in this item by hand: «Для всіх» keeps them. */
  edited: EditedFields;
  /** «Розміри» files; uploaded after the order is created. */
  sizeFiles: File[];
}

export interface CreateOrderFormValues {
  header: ProductionOrderHeaderValues;
  /** «Для всіх позицій». */
  bulk: BulkValues;
  lines: CreateOrderLine[];
  /** «Інші документи»; uploaded after the order is created. */
  extraFiles: File[];
}

/** The КП price tier the reports use; the form does not ask for it any more, the API still does. */
export const DEFAULT_REPORT_PRICE_TIER: ReportPriceTier = 'Wholesale';

export interface CreateOrderErrors {
  header: ProductionOrderHeaderErrors;
  lines: Record<number, ProductionItemErrors & { optionId?: string }>;
  form?: string;
}

/** yyyy-mm-dd in local time. */
export const todayIso = (now = new Date()) =>
  new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

export function createOrderFormValues(
  draft: ProductionQuoteDraft,
  today: string,
): CreateOrderFormValues {
  const dueDate = defaultDueDate(today);
  // One application by default: the first embroidery of the КП, else an empty one. The other
  // embroideries are picked in «Розрахунок вишивки» of the item.
  const first = draft.embroideries[0]?.calculation;
  const application = first
    ? {
        ...emptyItemApplication(),
        description: first.name,
        embroidery: { id: first.id, number: first.number, name: first.name },
      }
    : emptyItemApplication();
  return {
    header: { clientName: draft.clientName, orderDate: today, comment: '' },
    bulk: { dueDate, mainColor: '' },
    extraFiles: [],
    lines: draft.items.map((item) => ({
      quoteItemId: item.quoteItemId,
      include: true,
      optionId: item.options.length === 1 ? item.options[0].optionId : null,
      values: { ...createProductionItemFormValues(null, dueDate), applications: [application] },
      edited: noEditedFields(),
      sizeFiles: [],
    })),
  };
}

export function validateOrderHeader(
  values: ProductionOrderHeaderValues,
): ProductionOrderHeaderErrors {
  const errors: ProductionOrderHeaderErrors = {};
  if (!values.clientName.trim()) errors.clientName = 'Вкажіть клієнта.';
  if (!values.orderDate) errors.orderDate = 'Вкажіть дату створення.';
  return errors;
}

export function validateCreateOrder(values: CreateOrderFormValues): CreateOrderErrors {
  const errors: CreateOrderErrors = { header: validateOrderHeader(values.header), lines: {} };
  const included = values.lines.filter((line) => line.include);
  if (included.length === 0) errors.form = 'Оберіть хоча б одну позицію.';
  for (const line of included) {
    const lineErrors: ProductionItemErrors & { optionId?: string } = validateProductionItem(
      line.values,
    );
    if (line.optionId === null) lineErrors.optionId = 'Оберіть тканину.';
    if (Object.keys(lineErrors).length > 0) errors.lines[line.quoteItemId] = lineErrors;
  }
  return errors;
}

export const hasCreateOrderErrors = (errors: CreateOrderErrors) =>
  Boolean(errors.form) ||
  Object.keys(errors.header).length > 0 ||
  Object.keys(errors.lines).length > 0;

/** An application nobody filled in is not sent: the form always offers one «Нанесення». */
const withoutBlankApplications = (details: ProductionItemDetails): ProductionItemDetails => ({
  ...details,
  applications: details.applications.filter(
    (x) => x.place || x.description || x.color || x.embroideryCalculationId !== null,
  ),
});

export function createOrderBody(
  draft: ProductionQuoteDraft,
  values: CreateOrderFormValues,
  requestId: string,
): CreateProductionOrderBody {
  return {
    requestId,
    quoteId: draft.quoteId,
    clientName: values.header.clientName.trim(),
    orderDate: values.header.orderDate,
    comment: values.header.comment.trim() || null,
    priceTier: DEFAULT_REPORT_PRICE_TIER,
    items: values.lines
      .filter((line) => line.include && line.optionId !== null)
      .map((line) => ({
        quoteItemId: line.quoteItemId,
        quoteOptionId: line.optionId as number,
        details: withoutBlankApplications(productionItemDetails(line.values)),
      })),
  };
}

export const orderHeaderValues = (order: ProductionOrder): ProductionOrderHeaderValues => ({
  clientName: order.clientName,
  orderDate: order.orderDate,
  comment: order.comment ?? '',
});

/** The whole order as a save body, with one item replaced by the edited values. */
export function updateOrderBody(
  order: ProductionOrder,
  header: ProductionOrderHeaderValues,
  edited: { itemId: number; values: ProductionItemFormValues } | null,
): UpdateProductionOrderBody {
  return {
    version: order.version,
    clientName: header.clientName.trim(),
    orderDate: header.orderDate,
    comment: header.comment.trim() || null,
    items: order.items.map((item) => {
      const values =
        edited?.itemId === item.id ? edited.values : createProductionItemFormValues(item);
      return {
        id: item.id,
        details: productionItemDetails(values),
        sewingRate: order.permissions.seesSewingRate
          ? (parseMoney(values.sewingRate) ?? null)
          : null,
      };
    }),
  };
}
