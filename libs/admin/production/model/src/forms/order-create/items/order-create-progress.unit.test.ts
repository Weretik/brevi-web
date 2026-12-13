import { describe, expect, it } from 'vitest';

import { fillProgress, hasLineDetails, isLineFilled } from './order-create-progress';
import {
  createProductionItemFormValues,
  emptyItemApplication,
} from '../../orders/production-item-form';

const filled = {
  ...createProductionItemFormValues(),
  quantity: '5',
  dueDate: '2026-12-02',
  mainColor: 'Сірий',
};

describe('order create progress', () => {
  it('needs a fabric and the item rules', () => {
    expect(isLineFilled({ include: true, optionId: 1, values: filled })).toBe(true);
    expect(isLineFilled({ include: true, optionId: null, values: filled })).toBe(false);
    expect(isLineFilled({ include: true, optionId: 1, values: { ...filled, mainColor: '' } })).toBe(
      false,
    );
  });

  it('counts only the items that go to the workshop', () => {
    const lines = [
      { include: true, optionId: 1, values: filled },
      { include: true, optionId: 2, values: createProductionItemFormValues() },
      { include: false, optionId: 3, values: filled },
    ];
    expect(fillProgress(lines)).toEqual({ filled: 1, total: 2 });
  });

  it('opens details only when something is in them', () => {
    expect(hasLineDetails({ ...filled, applications: [emptyItemApplication()] }, 0)).toBe(false);
    expect(hasLineDetails({ ...filled, comment: ' x ' }, 0)).toBe(true);
    expect(hasLineDetails({ ...filled, additionalColors: ['Зелений'] }, 0)).toBe(true);
    expect(hasLineDetails(filled, 1)).toBe(true);
    expect(
      hasLineDetails(
        { ...filled, applications: [{ ...emptyItemApplication(), place: 'Спина' }] },
        0,
      ),
    ).toBe(true);
  });
});
