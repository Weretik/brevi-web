import { describe, expect, it } from 'vitest';

import { customerAliasError, legalEntityErrors } from './customer-names-validation';
import { cleanLegalEntityDraft, legalEntityDraft } from '../mappers/names/legal-entity-drafts';

const draft = { ...legalEntityDraft(null), name: 'ТОВ «Папір Продакт»' };

describe('customer names validation (CP-004)', () => {
  it('needs only the name', () => {
    expect(legalEntityErrors(draft)).toEqual({});
    expect(legalEntityErrors({ ...draft, name: '  ' })).toEqual({ name: 'Вкажіть назву юрособи.' });
  });

  it.each(['12345678', '1234567890', '123456789012', '1234 5678'])('takes the code %s', (taxCode) =>
    expect(legalEntityErrors({ ...draft, taxCode })).toEqual({}),
  );

  it('refuses a wrong code and IBAN', () => {
    const errors = legalEntityErrors({ ...draft, taxCode: '1234', iban: 'UA12' });
    expect(Object.keys(errors)).toEqual(['taxCode', 'iban']);
  });

  it('takes an IBAN typed with spaces and saves it without them', () => {
    const typed = { ...draft, iban: `ua21 ${'1'.repeat(25)}` };
    expect(legalEntityErrors(typed)).toEqual({});
    expect(cleanLegalEntityDraft(typed).iban).toBe(`UA21${'1'.repeat(25)}`);
  });

  it('checks another name', () => {
    expect(customerAliasError(' ')).toBe('Вкажіть назву.');
    expect(customerAliasError('Папір')).toBeNull();
    expect(customerAliasError('я'.repeat(301))).toBe('До 300 символів.');
  });
});
