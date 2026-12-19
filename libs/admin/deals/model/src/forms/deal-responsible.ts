import type { DealResponsibleOption } from '../entities/deal';

/** The words of a name, so «Прізвище Ім’я» and «ім'я прізвище» are the same person. */
const nameKey = (name: string) =>
  name.replace(/[’ʼ]/g, "'").toLowerCase().split(/\s+/).filter(Boolean).sort().join(' ');

/**
 * The employee a saved name of an imported deal stands for (правка 27): the only one with the same
 * words; null when there is none or more than one, so a deal is never given to the wrong person.
 */
export function matchDealResponsible(
  name: string | null,
  options: readonly DealResponsibleOption[],
): number | null {
  const key = name ? nameKey(name) : '';
  if (!key) return null;
  const found = options.filter((option) => nameKey(option.name) === key);
  return found.length === 1 ? found[0].id : null;
}
