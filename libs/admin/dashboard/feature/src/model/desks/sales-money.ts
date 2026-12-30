const whole = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 });
const exact = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const compact = new Intl.NumberFormat('uk-UA', { notation: 'compact', maximumFractionDigits: 1 });
const plural = new Intl.PluralRules('uk-UA');
const dealWords: Partial<Record<Intl.LDMLPluralRule, string>> = { one: 'угода', few: 'угоди' };

/** «125 300 ₴»; kopecks only when there are some. */
export const salesMoney = (value: number) =>
  `${(Number.isInteger(value) ? whole : exact).format(value)} ₴`;

/** «200 тис.» for a chart axis. */
export const shortMoney = (value: number) => compact.format(value);

/** «1 угода», «3 угоди», «12 угод». */
export const dealCount = (count: number) => `${count} ${dealWords[plural.select(count)] ?? 'угод'}`;
