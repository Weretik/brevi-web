import { savedDealLine } from './deal-lines';
import { matchDealResponsible } from './deal-responsible';
import { dealFormRetroBonus, dealFormTotal, parseDealNumber } from './deal-sums';

import type { SavedDealDates } from './deal-prepayment';
import type { DealDetail, DealInput, DealResponsibleOption } from '../entities/deal';

/** A client chosen in the form: from «Клієнти», or the name of an imported deal without a client. */
export interface DealCustomerOption {
  publicId: string;
  name: string;
}

export interface DealFormLine {
  /** Stable React key of the row; never sent. */
  key: string;
  /** `catalog`: a product of the catalogue or a КП, its name fixed; `custom`: «Разовий товар». */
  kind: 'catalog' | 'custom';
  title: string;
  sku: string;
  quantity: string;
  price: string;
}

/** The deal form (DEAL-002, DEAL-003): numbers and dates are kept as typed until «Зберегти». */
export interface DealFormValues {
  title: string;
  customer: DealCustomerOption | null;
  /** «Юрособа» (CP-004): null for «Не вказано», undefined while nobody has chosen. */
  legalEntityId: string | null | undefined;
  /** The client name of an imported deal without a client of «Клієнти»; kept when none is chosen. */
  unlinkedCustomerName: string | null;
  /** A Brevi employee (DEAL-003 D3); null for none. */
  responsibleUserId: number | null;
  /** The responsible name of an imported deal that matched no employee; kept when none is chosen. */
  unlinkedResponsibleName: string | null;
  funnelName: string;
  stageName: string;
  total: string;
  currency: string;
  /** Retro bonus as typed; empty is 0. */
  retroBonus: string;
  comment: string;
  result: string;
  /** Day of opening (`yyyy-mm-dd`); empty means today for a new deal. */
  openedOn: string;
  closedOn: string;
  /** «Дата передоплати» (DEAL-004); change it with `markPrepaid`. */
  prepaidOn: string;
  /** The saved moments and their days, so an untouched date keeps its time. */
  saved: SavedDealDates;
  lines: DealFormLine[];
}

export type DealFormErrors = Partial<
  Record<
    'title' | 'customer' | 'total' | 'currency' | 'retroBonus' | 'closedOn' | 'prepaidOn' | 'lines',
    string
  >
>;

/** Kyiv day of a moment as `yyyy-mm-dd`. */
export function kyivDay(moment: string): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Kyiv' }).format(new Date(moment));
}

/** A new deal, with the client already chosen when it is opened from the client card. */
export function emptyDealForm(customer: DealCustomerOption | null = null): DealFormValues {
  return {
    title: '',
    customer,
    legalEntityId: undefined,
    unlinkedCustomerName: null,
    responsibleUserId: null,
    unlinkedResponsibleName: null,
    funnelName: '',
    stageName: '',
    total: '0',
    currency: 'UAH',
    retroBonus: '',
    comment: '',
    result: '',
    openedOn: '',
    closedOn: '',
    prepaidOn: '',
    saved: { openedAt: null, openedOn: '', closedAt: null, closedOn: '', prepaidOn: '' },
    lines: [],
  };
}

/**
 * The form of a saved deal. The saved responsible stays chosen; an imported name that matched no
 * employee chooses the only employee with that name (правка 27), so saving does not drop it.
 */
export function dealFormFromDetail(
  deal: DealDetail,
  responsibles: readonly DealResponsibleOption[] = [],
): DealFormValues {
  const responsibleUserId =
    deal.responsibleUserId ?? matchDealResponsible(deal.responsibleName, responsibles);
  const openedOn = kyivDay(deal.openedAt);
  const closedOn = deal.closedAt ? kyivDay(deal.closedAt) : '';
  const prepaidOn = deal.prepaidOn ?? '';
  return {
    title: deal.title,
    customer: deal.customerId ? { publicId: deal.customerId, name: deal.customerName ?? '' } : null,
    legalEntityId: deal.legalEntityId,
    unlinkedCustomerName: deal.customerId ? null : deal.customerName,
    responsibleUserId,
    unlinkedResponsibleName: responsibleUserId ? null : deal.responsibleName,
    funnelName: deal.funnelName ?? '',
    stageName: deal.stageName ?? '',
    total: String(deal.total),
    currency: deal.currency,
    retroBonus: deal.retroBonus ? String(deal.retroBonus) : '',
    comment: deal.comment ?? '',
    result: deal.result ?? '',
    openedOn,
    closedOn,
    prepaidOn,
    saved: { openedAt: deal.openedAt, openedOn, closedAt: deal.closedAt, closedOn, prepaidOn },
    lines: deal.lines.map(savedDealLine),
  };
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
  const bonus = dealFormRetroBonus(values);
  if (!Number.isFinite(bonus) || bonus < 0) errors.retroBonus = 'Ретробонус — число, не менше 0.';
  else if (bonus > 0 && bonus > dealFormTotal(values))
    errors.retroBonus = 'Ретробонус не може бути більшим за суму угоди.';
  if (!/^[A-Za-z]{3}$/.test(values.currency.trim()))
    errors.currency = 'Валюта — три латинські літери, наприклад UAH.';
  if (values.openedOn && values.closedOn && values.closedOn < values.openedOn)
    errors.closedOn = 'Дата закриття не може бути раніше дати відкриття.';
  if (values.prepaidOn > kyivDay(new Date().toISOString()))
    errors.prepaidOn = 'Дата передоплати не може бути в майбутньому.';
  if (values.lines.some((line) => !line.title.trim())) errors.lines = 'Кожен рядок має мати назву.';
  else if (values.lines.some((line) => !notNegative(line.quantity) || !notNegative(line.price)))
    errors.lines = 'Вкажіть кількість і ціну в кожному рядку: числа, не менше 0.';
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
    legalEntityId: values.customer ? (values.legalEntityId ?? null) : null,
    responsibleUserId: values.responsibleUserId,
    funnelName: text(values.funnelName),
    stageName: text(values.stageName),
    total: dealFormTotal(values),
    currency: values.currency.trim().toUpperCase(),
    retroBonus: dealFormRetroBonus(values),
    comment: text(values.comment),
    result: text(values.result),
    openedAt: momentOf(values.openedOn, values.saved.openedOn, values.saved.openedAt),
    closedAt: momentOf(values.closedOn, values.saved.closedOn, values.saved.closedAt),
    prepaidOn: values.prepaidOn || null,
    lines: values.lines.map((line) => ({
      title: line.title.trim(),
      sku: text(line.sku),
      quantity: parseDealNumber(line.quantity),
      price: parseDealNumber(line.price),
    })),
  };
}
