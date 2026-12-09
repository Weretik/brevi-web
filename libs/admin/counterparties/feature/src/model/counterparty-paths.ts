import { defaultCounterpartiesTab } from './counterparties-tabs';

import type { CounterpartiesTab } from './counterparties-tabs';

/** «Менеджер сервісу → Контрагенти». */
export const counterpartiesPath = '/crm/counterparties';

/** The page on one tab; the default tab keeps the URL without `?tab=`. */
export function counterpartiesTabPath(tab: CounterpartiesTab): string {
  return tab === defaultCounterpartiesTab ? counterpartiesPath : `${counterpartiesPath}?tab=${tab}`;
}

/** The client card page (CARD-001). */
export const customerCardPath = (id: string) =>
  `${counterpartiesPath}/clients/${encodeURIComponent(id)}`;

/** The supplier card page (CARD-001). */
export const supplierCardPath = (id: number) => `${counterpartiesPath}/suppliers/${id}`;
