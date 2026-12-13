import type { InternalLineForm } from './telephony-settings';

/** 1–10 digits, as the backend checks (R-09). */
export function isInternalNumber(value: string): boolean {
  return /^[0-9]{1,10}$/.test(value.trim());
}

/** The Ukrainian errors of the internal number form by field; empty when it can be saved. */
export function internalLineErrors(
  form: InternalLineForm,
): Partial<Record<keyof InternalLineForm, string>> {
  const errors: Partial<Record<keyof InternalLineForm, string>> = {};
  if (!isInternalNumber(form.number)) errors.number = 'Внутрішній номер — від 1 до 10 цифр.';
  if (form.staffUserId <= 0) errors.staffUserId = 'Оберіть менеджера.';
  return errors;
}
