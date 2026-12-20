import { maxMinor, minorToInput, parseMoneyToMinor } from '../../mappers/money/finance-money';

import type { CustomerOpeningBalance, CustomerOpeningBalanceBody } from './receivables-policy';

/** The «Початковий борг» panel: hryvnias as typed and an optional comment. */
export interface CustomerOpeningBalanceFormValues {
  amount: string;
  comment: string;
}

export const openingBalanceCommentLimit = 500;

export function createOpeningBalanceFormValues(
  balance: CustomerOpeningBalance,
): CustomerOpeningBalanceFormValues {
  return {
    amount: balance.version === 0 ? '' : minorToInput(balance.amountMinor),
    comment: balance.comment ?? '',
  };
}

/** Ukrainian messages per field; empty when the form may be sent. An empty amount means 0 (remove). */
export function openingBalanceErrors(
  values: CustomerOpeningBalanceFormValues,
): Partial<Record<keyof CustomerOpeningBalanceFormValues, string>> {
  const errors: Partial<Record<keyof CustomerOpeningBalanceFormValues, string>> = {};
  const minor = values.amount.trim() === '' ? 0 : parseMoneyToMinor(values.amount);
  if (minor === null || Math.abs(minor) > maxMinor)
    errors.amount = 'Вкажіть суму у гривнях, наприклад 12 500,00 або -300.';
  if (values.comment.trim().length > openingBalanceCommentLimit)
    errors.comment = `Коментар — не більше ${openingBalanceCommentLimit} символів.`;
  return errors;
}

/** Request fields; call only after `openingBalanceErrors` came back empty. */
export function openingBalanceBody(
  values: CustomerOpeningBalanceFormValues,
  version: number,
): CustomerOpeningBalanceBody {
  const minor = values.amount.trim() === '' ? 0 : (parseMoneyToMinor(values.amount) ?? 0);
  const comment = values.comment.trim();
  return { amountMinor: minor, comment: minor === 0 || !comment ? null : comment, version };
}
