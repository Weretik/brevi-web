import { describe, expect, it } from 'vitest';

import { describeTasksImport } from './task-import-text';

describe('describeTasksImport', () => {
  it('names every count of the import in Ukrainian', () => {
    expect(
      describeTasksImport({
        received: 12,
        added: 5,
        updated: 2,
        unchanged: 3,
        changedInBrevi: 1,
        oldCompletedSkipped: 1,
        assigneeNotFound: 4,
        linkedToCustomer: 6,
        linkedToLead: 2,
      }),
    ).toBe(
      'Отримано 12: додано 5, оновлено 2, без змін 3, змінені в Brevi 1, ' +
        "старі виконані пропущено 1, виконавця не знайдено 4, прив'язано до клієнтів 6, до лідів 2.",
    );
  });
});
