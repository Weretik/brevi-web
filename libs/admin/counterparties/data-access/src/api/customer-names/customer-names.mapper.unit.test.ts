import { HttpError } from '@admin/shared/api-client';
import { describe, expect, it } from 'vitest';

import { mapCustomerNames } from './customer-names.mapper';
import { customerNamesApiError } from '../../errors/customer-names-api-error';

const names = {
  legalEntities: [
    {
      id: '44444444-4444-4444-8444-444444444444',
      name: 'Папір-Мал ТОВ',
      taxCode: '12345678',
      iban: null,
      address: null,
      isPrimary: true,
    },
  ],
  aliases: [{ id: '55555555-5555-4555-8555-555555555555', name: 'Папір' }],
};

describe('customer names mapper (CP-004)', () => {
  it('maps the legal entities and the other names', () => {
    expect(mapCustomerNames(names)).toEqual(names);
  });

  it('refuses a malformed entity', () => {
    expect(() =>
      mapCustomerNames({ ...names, legalEntities: [{ ...names.legalEntities[0], id: 7 }] }),
    ).toThrow();
  });

  it('tells which card already has the code', () => {
    const detail = 'Код 12345678 уже записаний у клієнта «Папір-Мал».';
    expect(customerNamesApiError(new HttpError(409, { status: 409, detail })).message).toBe(detail);
  });

  it('shows the reason of a refused field', () => {
    const refused = new HttpError(400, { errors: { iban: ['IBAN — UA і 27 цифр.'] } });
    expect(customerNamesApiError(refused).message).toBe('IBAN — UA і 27 цифр.');
  });
});
