import { describe, expect, it } from 'vitest';

import { changeValue, describeCustomerChange } from './describe-customer-change';

import type { CustomerChange } from '../../entities/timeline/customer-change';

const line: CustomerChange = {
  occurredAt: '2026-12-13T10:00:00Z',
  authorUserId: 7,
  authorName: 'Анна',
  action: 'ContactChanged',
  subject: 'Олена',
  changes: [],
};

describe('describeCustomerChange', () => {
  it('names the action and the contact it is about', () => {
    expect(describeCustomerChange(line)).toBe('Змінено контакт «Олена»');
    expect(describeCustomerChange({ ...line, action: 'Imported', subject: null })).toBe(
      'Перенесено з KeepinCRM',
    );
  });

  it('names the file a line is about (CP-003)', () => {
    expect(describeCustomerChange({ ...line, action: 'FileAdded', subject: 'договір.pdf' })).toBe(
      'Додано файл «договір.pdf»',
    );
    expect(describeCustomerChange({ ...line, action: 'FileRemoved', subject: 'прайс.xlsx' })).toBe(
      'Видалено файл «прайс.xlsx»',
    );
  });

  it('shows an empty value as a dash', () => {
    expect(changeValue(null)).toBe('—');
    expect(changeValue('так')).toBe('так');
  });
});
