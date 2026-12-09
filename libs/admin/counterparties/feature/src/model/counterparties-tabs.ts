/**
 * Tabs of «Менеджер сервісу → Контрагенти», in the order the page shows them. The first tab is the default
 * and keeps the URL without `?tab=`.
 */
export const counterpartiesTabs = [
  { value: 'clients', label: 'Клієнти' },
  { value: 'suppliers', label: 'Постачальники' },
] as const;

export type CounterpartiesTab = (typeof counterpartiesTabs)[number]['value'];

export const defaultCounterpartiesTab: CounterpartiesTab = counterpartiesTabs[0].value;

/** `?tab=` of the page; an unknown or missing value opens the default tab. */
export function counterpartiesTabOf(value: string | null): CounterpartiesTab {
  return counterpartiesTabs.find((tab) => tab.value === value)?.value ?? defaultCounterpartiesTab;
}
