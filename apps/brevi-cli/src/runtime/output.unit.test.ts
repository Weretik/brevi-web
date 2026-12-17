import { describe, expect, it } from 'vitest';

import { apiFailure, printTable } from './output.ts';

describe('output', () => {
  it('lines up a table for a person', () => {
    expect(
      printTable([
        { id: 1, name: 'Габардин' },
        { id: 22, name: null },
      ]).stdout,
    ).toBe('id  name    \n1   Габардин\n22          ');
  });

  it('shows the API problem detail with the status', () => {
    expect(apiFailure(409, { detail: 'Вже є.' }).stderr).toBe('Помилка 409: Вже є.');
    expect(apiFailure(403, null).stderr).toContain('Немає прав');
  });
});
