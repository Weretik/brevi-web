import { describe, expect, it } from 'vitest';

import { leadClientReasons, leadWithoutCardNote } from './lead-client-labels';
import {
  chosenClient,
  emptyLeadConversionForm,
  leadConversionErrors,
  newClient,
  newClientRefusal,
  toLeadConversion,
} from './lead-conversion-rules';

import type { LeadClientMatch, LeadClientMatches } from '../../entities/lead-client';

const similar: LeadClientMatch = {
  customerId: 'c1',
  name: 'Альфа',
  taxCode: null,
  responsibleName: null,
  active: true,
  isSame: false,
  reasons: ['Phone', 'Name'],
};
const matches = (items: LeadClientMatch[], needsResponsible = false): LeadClientMatches => ({
  items,
  needsResponsible,
  phones: [],
  emails: [],
});
const form = emptyLeadConversionForm;

describe('lead conversion rules', () => {
  it('makes a new card when nothing matches and never chooses a match itself', () => {
    expect(chosenClient(form, matches([]))).toBe(newClient);
    expect(leadConversionErrors(form, matches([]))).toEqual({});
    expect(chosenClient(form, matches([similar]))).toBeNull();
    expect(leadConversionErrors(form, matches([similar]))).toEqual({
      choice: 'Оберіть картку клієнта.',
    });
  });

  it('needs a confirmation for a new card beside a similar one', () => {
    const chosen = { ...form, choice: newClient };
    expect(leadConversionErrors(chosen, matches([similar]))).toEqual({
      confirmNew: 'Підтвердьте, що це інша компанія.',
    });
    const confirmed = { ...chosen, confirmNew: true };
    expect(leadConversionErrors(confirmed, matches([similar]))).toEqual({});
    expect(toLeadConversion(confirmed, matches([similar]))).toMatchObject({
      customerId: null,
      confirmNew: true,
    });
  });

  it('refuses a new card for the same company and a card not in use', () => {
    const same = matches([{ ...similar, isSame: true, active: false }]);
    expect(newClientRefusal(same)).toBe('Клієнт «Альфа» уже є, друга картка не створюється.');
    expect(leadConversionErrors({ ...form, choice: newClient, confirmNew: true }, same)).toEqual({
      choice: 'Оберіть картку клієнта.',
    });
    expect(leadConversionErrors({ ...form, choice: 'c1' }, same)).toHaveProperty('choice');
  });

  it('asks for a manager only when the lead has none', () => {
    expect(leadConversionErrors(form, matches([], true))).toEqual({
      responsibleUserId: 'Оберіть відповідального менеджера.',
    });
    const chosen = { ...form, taxCode: ' 12345678 ', choice: 'c1', responsibleUserId: 5 };
    expect(toLeadConversion(chosen, matches([similar], true))).toEqual({
      customerId: 'c1',
      taxCode: '12345678',
      responsibleUserId: 5,
      confirmNew: false,
    });
    expect(toLeadConversion(chosen, matches([similar])).responsibleUserId).toBeNull();
  });

  it('names the reasons and an old «Перенесено в CRM» without a card', () => {
    expect(leadClientReasons(['TaxCode', 'Phone'])).toBe('Збігається: ЄДРПОУ / ІПН, телефон');
    const old = {
      stage: 'Client',
      isConverted: false,
      lastResultName: 'Перенесено в CRM',
    } as const;
    expect(leadWithoutCardNote(old)).toBe(
      'Лід закрито з результатом «Перенесено в CRM», але картки клієнта немає.',
    );
    expect(leadWithoutCardNote({ ...old, isConverted: true })).toBeNull();
    expect(leadWithoutCardNote({ ...old, stage: 'InWork' })).toBeNull();
  });
});
