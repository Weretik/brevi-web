import type { ProductionItemFormValues } from '../orders/production-item-form';

/** Days from the creation date to the default «Готово до». */
export const DEFAULT_DUE_DAYS = 28;

/** The values of «Для всіх позицій». */
export interface BulkValues {
  dueDate: string;
  mainColor: string;
}

/** Which of the bulk fields the manager typed in this item by hand. */
export interface EditedFields {
  dueDate: boolean;
  mainColor: boolean;
}

export const noEditedFields = (): EditedFields => ({ dueDate: false, mainColor: false });

/** yyyy-mm-dd plus the days, calendar arithmetic without time zones. */
export function addDaysIso(iso: string, days: number): string {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export const defaultDueDate = (today: string) => addDaysIso(today, DEFAULT_DUE_DAYS);

/** The item changed by the manager: a bulk field whose value differs is now «by hand». */
export function markEdited(
  edited: EditedFields,
  before: Pick<ProductionItemFormValues, 'dueDate' | 'mainColor'>,
  after: Pick<ProductionItemFormValues, 'dueDate' | 'mainColor'>,
): EditedFields {
  return {
    dueDate: edited.dueDate || before.dueDate !== after.dueDate,
    mainColor: edited.mainColor || before.mainColor !== after.mainColor,
  };
}

interface BulkLine {
  include: boolean;
  values: Pick<ProductionItemFormValues, 'dueDate' | 'mainColor'>;
  edited: EditedFields;
}

/**
 * «Застосувати до всіх»: fills the included items; a field the manager edited by hand in an
 * item stays, and an empty bulk value changes nothing. Applied values are not «by hand».
 */
export function applyBulk<T extends BulkLine>(lines: T[], bulk: BulkValues): T[] {
  return lines.map((line) => {
    if (!line.include) return line;
    const dueDate = bulk.dueDate && !line.edited.dueDate ? bulk.dueDate : line.values.dueDate;
    const mainColor =
      bulk.mainColor.trim() && !line.edited.mainColor ? bulk.mainColor : line.values.mainColor;
    return { ...line, values: { ...line.values, dueDate, mainColor } };
  });
}
