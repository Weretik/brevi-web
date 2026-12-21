import {
  createProductionItemFormValues,
  parseMoney,
  productionItemDetails,
  validateProductionItem,
} from './production-item-form';
import { createOrderLine } from '../order-create/items/order-create-lines';

import type { ProductionItemErrors, ProductionItemFormValues } from './production-item-form';
import type { ProductionOrder, ReportPriceTier } from '../../entities/orders/production-order';
import type {
  CreateProductionOrderBody,
  ProductionItemDetails,
  ProductionOrderCustomer,
  ProductionQuoteDraft,
  UpdateProductionOrderBody,
} from '../../entities/orders/production-order-inputs';
import type { CreateOrderLine } from '../order-create/items/order-create-lines';

export interface ProductionOrderHeaderValues {
  clientName: string;
  orderDate: string;
  comment: string;
}

export type ProductionOrderHeaderErrors = Partial<Record<'clientName' | 'orderDate', string>>;

export interface CreateOrderFormValues {
  /** The client card, required; `header.clientName` mirrors its name. */
  customer: ProductionOrderCustomer | null;
  header: ProductionOrderHeaderValues;
  lines: CreateOrderLine[];
  /** «Інші документи»; uploaded after the order is created. */
  extraFiles: File[];
}

/** The КП price tier the reports use; the form does not ask for it any more, the API still does. */
export const DEFAULT_REPORT_PRICE_TIER: ReportPriceTier = 'Wholesale';

export interface CreateOrderErrors {
  customer?: string;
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
  return {
    customer: draft.customer,
    header: { clientName: draft.customer?.name ?? '', orderDate: today, comment: '' },
    extraFiles: [],
    lines: draft.items.map((item) => createOrderLine(draft, item, today)),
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
  const { orderDate } = validateOrderHeader(values.header);
  const errors: CreateOrderErrors = { header: orderDate ? { orderDate } : {}, lines: {} };
  if (!values.customer) errors.customer = 'Оберіть клієнта зі списку контрагентів.';
  const included = values.lines.filter((line) => line.include);
  if (included.length === 0) errors.form = 'Додайте хоча б один товар із КП.';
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
  Boolean(errors.customer) ||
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
    customerPublicId: values.customer?.publicId ?? '',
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
