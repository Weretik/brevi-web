import { formatDay } from './format-production';

import type { ProductionItem } from '../entities/orders/production-order';

const two = (value: number) => String(value).padStart(2, '0');

/** The task number as the form prints it: «Ц-00071» (the number padded to five digits). */
export const formatTaskNumber = (number: number) => `Ц-${String(number).padStart(5, '0')}`;

/** «Відмітка часу»: «09.12.2026 14:31» in the local time of the printing machine. */
export const formatSheetTimestamp = (at: Date) =>
  `${two(at.getDate())}.${two(at.getMonth() + 1)}.${at.getFullYear()} ${two(at.getHours())}:${two(at.getMinutes())}`;

/** «КП 113-10-2026»; empty when the order has no КП (the old orders keep it as text, or none). */
export const formatSheetQuote = (quoteNumber: string | null) =>
  quoteNumber?.trim() ? `КП ${quoteNumber.trim().replace(/^КП[\s-]*/i, '')}` : '';

const amount = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 3 });
const money = new Intl.NumberFormat('uk-UA', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatSheetQuantity = (quantity: number) => `${amount.format(quantity)} шт.`;

/** Written on the form when the model card has no season or rate: never a zero or a blank. */
export const NOT_SET = 'Не вказано';

/** «94,50 грн/шт.»; «Не вказано» when no rate is set; «—» when the person may not see it. */
export const formatSheetRate = (rate: number | null, visible = true) =>
  !visible ? '—' : rate === null ? NOT_SET : `${money.format(rate)} грн/шт.`;

const unitLabels: Record<string, string> = {
  Metre: 'м',
  Piece: 'шт.',
  Service: 'послуга',
  Kilogram: 'кг',
};

/** «1,45 м» for a norm or a plan; «—» when not set. */
export const formatSheetAmount = (value: number | null, unit: string) =>
  value === null ? '—' : `${amount.format(value)} ${unitLabels[unit] ?? unit}`;

/** «Тканина "Грета" · 53% бавовна, 47% поліестер · 220 г/м²»: the fabric, its composition and density, one line. */
export const formatSheetFabric = (item: ProductionItem) =>
  [
    item.fabricName,
    item.description?.fabricComposition,
    item.description?.fabricDensity ? `${item.description.fabricDensity} г/м²` : null,
  ]
    .filter(Boolean)
    .join(' · ') || '—';

export { formatDay as formatSheetDay };
