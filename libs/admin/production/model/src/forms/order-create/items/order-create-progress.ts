import { validateProductionItem } from '../../orders/production-item-form';

import type { ProductionItemFormValues } from '../../orders/production-item-form';

interface ProgressLine {
  include: boolean;
  optionId: number | null;
  values: ProductionItemFormValues;
}

/** An item is filled when it has a fabric and passes the item rules. */
export const isLineFilled = (line: ProgressLine) =>
  line.optionId !== null && Object.keys(validateProductionItem(line.values)).length === 0;

/** «Заповнено X з Y»: of the items that go to the workshop. */
export function fillProgress(lines: readonly ProgressLine[]): { filled: number; total: number } {
  const included = lines.filter((line) => line.include);
  return { filled: included.filter(isLineFilled).length, total: included.length };
}

/** Whether the details of an item hold something, so the card opens them by itself. */
export function hasLineDetails(values: ProductionItemFormValues, files: number): boolean {
  return (
    files > 0 ||
    values.additionalColors.some((x) => x.trim()) ||
    Boolean(values.sizesText.trim() || values.technicalChanges.trim() || values.comment.trim()) ||
    values.applications.some(
      (x) =>
        x.embroidery !== null || Boolean(x.place.trim() || x.description.trim() || x.color.trim()),
    )
  );
}
