import type { NewLeadFormValues } from '../forms/new-lead-form';
import type { OwnTaskFormValues } from '../forms/own-task-form';

export type NewLeadFormErrors = Partial<Record<keyof NewLeadFormValues, string>>;
export type OwnTaskFormErrors = Partial<Record<keyof OwnTaskFormValues, string>>;

export const newLeadTextMaxLength = 200;
export const newLeadCommentMaxLength = 2000;
export const ownTaskTitleMaxLength = 200;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const shortFields: readonly [keyof NewLeadFormValues, string][] = [
  ['company', 'Назва'],
  ['phone', 'Телефон'],
  ['email', 'Пошта'],
  ['region', 'Регіон'],
  ['industry', 'Галузь'],
  ['whomToCall', '«Кому дзвонити»'],
];

/** The server checks the same (LEAD-001, create lead); this only explains it before sending. */
export function validateNewLeadForm(values: NewLeadFormValues): NewLeadFormErrors {
  const errors: NewLeadFormErrors = {};
  for (const [field, label] of shortFields) {
    if (String(values[field]).trim().length > newLeadTextMaxLength)
      errors[field] = `${label} до ${newLeadTextMaxLength} символів.`;
  }
  if (!values.company.trim()) errors.company = 'Вкажіть назву підприємства.';
  if (!values.phone.trim()) errors.phone = 'Вкажіть телефон.';
  if (values.email.trim() && !emailPattern.test(values.email.trim()))
    errors.email = 'Невірна адреса пошти.';
  if (values.comment.length > newLeadCommentMaxLength)
    errors.comment = `Коментар до ${newLeadCommentMaxLength} символів.`;
  return errors;
}

export function validateOwnTaskForm(values: OwnTaskFormValues): OwnTaskFormErrors {
  const errors: OwnTaskFormErrors = {};
  const title = values.title.trim();
  if (!title) errors.title = 'Напишіть, що зробити.';
  else if (title.length > ownTaskTitleMaxLength)
    errors.title = `Назва до ${ownTaskTitleMaxLength} символів.`;
  if (!values.date) errors.date = 'Оберіть день.';
  return errors;
}
