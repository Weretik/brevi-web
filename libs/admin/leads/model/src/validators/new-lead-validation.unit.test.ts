import { describe, expect, it } from 'vitest';

import { validateNewLeadForm, validateOwnTaskForm } from './new-lead-validation';
import { emptyNewLeadForm } from '../forms/new-lead-form';

describe('validateNewLeadForm', () => {
  it('asks for the company and the phone', () => {
    expect(validateNewLeadForm(emptyNewLeadForm(true))).toEqual({
      company: 'Вкажіть назву підприємства.',
      phone: 'Вкажіть телефон.',
    });
  });

  it('accepts a filled form and checks the mail and lengths', () => {
    const values = { ...emptyNewLeadForm(false), company: 'ТОВ Склад', phone: '+380 67 000 00 00' };
    expect(validateNewLeadForm(values)).toEqual({});
    expect(validateNewLeadForm({ ...values, email: 'не пошта' }).email).toBe(
      'Невірна адреса пошти.',
    );
    expect(validateNewLeadForm({ ...values, region: 'x'.repeat(201) }).region).toBe(
      'Регіон до 200 символів.',
    );
  });
});

describe('validateOwnTaskForm', () => {
  it('needs what to do and the day', () => {
    expect(validateOwnTaskForm({ title: ' ', date: '' })).toEqual({
      title: 'Напишіть, що зробити.',
      date: 'Оберіть день.',
    });
    expect(validateOwnTaskForm({ title: 'Передзвонити бухгалтеру', date: '2026-12-09' })).toEqual(
      {},
    );
  });
});
