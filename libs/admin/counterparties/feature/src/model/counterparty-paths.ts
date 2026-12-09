import { defaultCounterpartiesTab } from './counterparties-tabs';

import type { CounterpartiesTab } from './counterparties-tabs';

/** «Менеджер сервісу → Контрагенти». */
export const counterpartiesPath = '/crm/counterparties';

/** The page on one tab; the default tab keeps the URL without `?tab=`. */
export function counterpartiesTabPath(tab: CounterpartiesTab): string {
  return tab === defaultCounterpartiesTab ? counterpartiesPath : `${counterpartiesPath}?tab=${tab}`;
}

/**
 * The page with the given query: `?tab=` of the default tab is dropped, so the URL stays the same for
 * every way to open the clients tab.
 */
export function counterpartiesPageUrl(query: URLSearchParams): string {
  const params = new URLSearchParams(query);
  if (params.get('tab') === defaultCounterpartiesTab) params.delete('tab');
  const search = params.toString();
  return search ? `${counterpartiesPath}?${search}` : counterpartiesPath;
}

/** The client card page (CARD-001). */
export const customerCardPath = (id: string) =>
  `${counterpartiesPath}/clients/${encodeURIComponent(id)}`;

/** The supplier card page (CARD-001). */
export const supplierCardPath = (id: number) => `${counterpartiesPath}/suppliers/${id}`;

/** A supplier ID from a URL segment: a positive whole number, else null. */
export function supplierIdOf(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}
