/** How a deal ended, as BreviERP keeps it (KeepinCRM `result`); null while the deal is open. */
export const dealResults = [
  { value: 'successful', label: 'Успішна' },
  { value: 'failed', label: 'Неуспішна' },
  { value: 'archived', label: 'В архіві' },
] as const;

/** The Ukrainian name of a result: «Відкрита» for none, the raw text for one Brevi does not know. */
export function dealResultLabel(result: string | null): string {
  if (!result) return 'Відкрита';
  return dealResults.find((item) => item.value === result)?.label ?? result;
}
