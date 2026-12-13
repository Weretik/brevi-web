import type { DealDetail, DealInput } from './deal';

/** A client chosen in the form: from «Клієнти», or the name of an imported deal without a client. */
export interface DealCustomerOption {
  publicId: string;
  name: string;
}

export interface DealFormLine {
  /** Stable React key of the row; never sent. */
  key: string;
  title: string;
  sku: string;
  quantity: string;
  price: string;
}

/** The deal form (DEAL-002): numbers and dates are kept as typed until «Зберегти». */
export interface DealFormValues {
  title: string;
  customer: DealCustomerOption | null;
  /** The client name of an imported deal without a client of «Клієнти»; kept when none is chosen. */
  unlinkedCustomerName: string | null;
  responsibleName: string;
  funnelName: string;
  stageName: string;
  total: string;
  currency: string;
  comment: string;
  result: string;
  /** Day of opening (`yyyy-mm-dd`); empty means today for a new deal. */
  openedOn: string;
  closedOn: string;
  /** The saved moments and their days, so an untouched date keeps its time. */
  saved: { openedAt: string | null; openedOn: string; closedAt: string | null; closedOn: string };
  lines: DealFormLine[];
}

export type DealFormErrors = Partial<
  Record<'title' | 'customer' | 'total' | 'currency' | 'closedOn' | 'lines', string>
>;

let lineSeed = 0;

export function emptyDealLine(): DealFormLine {
  lineSeed += 1;
  return { key: `line-${lineSeed}`, title: '', sku: '', quantity: '1', price: '0' };
}

/** Kyiv day of a moment as `yyyy-mm-dd`. */
export function kyivDay(moment: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(new Date(moment));
}

/** A new deal, with the client already chosen when it is opened from the client card. */
export function emptyDealForm(customer: DealCustomerOption | null = null): DealFormValues {
  return {
    title: '',
    customer,
    unlinkedCustomerName: null,
    responsibleName: '',
    funnelName: '',
    stageName: '',
    total: '0',
    currency: 'UAH',
    comment: '',
    result: '',
    openedOn: '',
    closedOn: '',
    saved: { openedAt: null, openedOn: '', closedAt: null, closedOn: '' },
    lines: [],
  };
}

export function dealFormFromDetail(deal: DealDetail): DealFormValues {
  const openedOn = kyivDay(deal.openedAt);
  const closedOn = deal.closedAt ? kyivDay(deal.closedAt) : '';
  return {
    title: deal.title,
    customer: deal.customerId ? { publicId: deal.customerId, name: deal.customerName ?? '' } : null,
    unlinkedCustomerName: deal.customerId ? null : deal.customerName,
    responsibleName: deal.responsibleName ?? '',
    funnelName: deal.funnelName ?? '',
    stageName: deal.stageName ?? '',
    total: String(deal.total),
    currency: deal.currency,
    comment: deal.comment ?? '',
    result: deal.result ?? '',
    openedOn,
    closedOn,
    saved: { openedAt: deal.openedAt, openedOn, closedAt: deal.closedAt, closedOn },
    lines: deal.lines.map((line) => ({
      ...emptyDealLine(),
      title: line.title,
      sku: line.sku ?? '',
      quantity: String(line.quantity),
      price: String(line.price),
    })),
  };
}

/** A typed number: a comma works as the decimal point; NaN when it is not a number. */
export function parseDealNumber(text: string): number {
  const value = text.trim().replace(/\s/g, '').replace(',', '.');
  return value === '' ? Number.NaN : Number(value);
}

const kopecks = (value: number) => Math.round(value * 100) / 100;

/** A line's sum as BreviERP counts it: quantity × price rounded to kopecks; 0 while not a number. */
export function dealLineSum(line: DealFormLine): number {
  const quantity = parseDealNumber(line.quantity);
  const price = kopecks(parseDealNumber(line.price));
  return Number.isFinite(quantity) && Number.isFinite(price) ? kopecks(quantity * price) : 0;
}

/** The deal's sum: of its lines when it has any, else the typed one (DEAL-002 D3). */
export function dealFormTotal(values: DealFormValues): number {
  if (values.lines.length > 0)
    return kopecks(values.lines.reduce((sum, line) => sum + dealLineSum(line), 0));
  const typed = parseDealNumber(values.total);
  return Number.isFinite(typed) ? kopecks(typed) : 0;
}

const notNegative = (text: string) => {
  const value = parseDealNumber(text);
  return Number.isFinite(value) && value >= 0;
};

/** The checks BreviERP makes too, with its Ukrainian messages, so the person sees them before saving. */
export function validateDealForm(
  values: DealFormValues,
  customerRequired: boolean,
): DealFormErrors {
  const errors: DealFormErrors = {};
  if (!values.title.trim()) errors.title = 'Угода має мати назву.';
  if (customerRequired && !values.customer) errors.customer = 'Оберіть клієнта.';
  if (values.lines.length === 0 && !notNegative(values.total))
    errors.total = 'Сума угоди не може бути від’ємною.';
  if (!/^[A-Za-z]{3}$/.test(values.currency.trim()))
    errors.currency = 'Валюта — три латинські літери, наприклад UAH.';
  if (values.openedOn && values.closedOn && values.closedOn < values.openedOn)
    errors.closedOn = 'Дата закриття не може бути раніше дати відкриття.';
  if (values.lines.some((line) => !line.title.trim())) errors.lines = 'Кожен рядок має мати назву.';
  else if (values.lines.some((line) => !notNegative(line.quantity) || !notNegative(line.price)))
    errors.lines = 'Кількість і ціна в рядках — числа, не менше 0.';
  return errors;
}

/** Midnight of a Kyiv day as a moment; the saved moment when the day was not changed. */
function momentOf(day: string, savedDay: string, savedAt: string | null): string | null {
  if (!day) return null;
  if (day === savedDay && savedAt) return savedAt;
  return new Date(`${day}T00:00:00+02:00`).toISOString();
}

const text = (value: string) => value.trim() || null;

/** The request of a valid form. */
export function dealInputFromForm(values: DealFormValues): DealInput {
  return {
    title: values.title.trim(),
    customerId: values.customer?.publicId ?? null,
    responsibleName: text(values.responsibleName),
    funnelName: text(values.funnelName),
    stageName: text(values.stageName),
    total: dealFormTotal(values),
    currency: values.currency.trim().toUpperCase(),
    comment: text(values.comment),
    result: text(values.result),
    openedAt: momentOf(values.openedOn, values.saved.openedOn, values.saved.openedAt),
    closedAt: momentOf(values.closedOn, values.saved.closedOn, values.saved.closedAt),
    lines: values.lines.map((line) => ({
      title: line.title.trim(),
      sku: text(line.sku),
      quantity: parseDealNumber(line.quantity),
      price: parseDealNumber(line.price),
    })),
  };
}
