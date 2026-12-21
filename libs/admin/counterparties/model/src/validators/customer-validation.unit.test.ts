import { describe, expect, it } from 'vitest';

import { customerErrors, contactErrors, employeeCountError } from './customer-validation';
import { customerDraft, contactDraft } from '../mappers/customers/customer-drafts';

describe('client forms', () => {
  it('requires a client name without forcing a legal identity on a person', () => {
    expect(
      customerErrors({ ...customerDraft(), kind: 'person', displayName: 'Synthetic person' }),
    ).toEqual({});
    expect(customerErrors(customerDraft())['displayName']).toBeTruthy();
  });
  it('accepts an international phone and rejects an invalid channel', () => {
    expect(
      contactErrors({
        ...contactDraft(),
        name: 'Synthetic',
        channels: [{ kind: 'phone', value: '+44 (20) 1234-5678' }],
      }),
    ).toEqual({});
    expect(
      contactErrors({
        ...contactDraft(),
        name: 'Synthetic',
        channels: [{ kind: 'email', value: 'invalid' }],
      })['channel.0'],
    ).toBeTruthy();
  });
  it('keeps an employee range as written and refuses a count without a number or going down', () => {
    expect(employeeCountError('40–100')).toBeNull();
    expect(employeeCountError('40-100')).toBeNull();
    expect(employeeCountError('25')).toBeNull();
    expect(employeeCountError('')).toBeNull();
    expect(employeeCountError('багато')).toMatch(/число або діапазон/);
    expect(employeeCountError('100–40')).toMatch(/число або діапазон/);
    const draft = { ...customerDraft(), displayName: 'Папір-Мал ТОВ' };
    expect(customerErrors({ ...draft, employeeCount: 'багато' })['employeeCount']).toBeTruthy();
    expect(
      customerErrors({ ...draft, activityType: 'а'.repeat(201) })['activityType'],
    ).toBeTruthy();
  });
});
