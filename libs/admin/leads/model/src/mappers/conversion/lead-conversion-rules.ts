import type { LeadClientMatches, LeadConversion } from '../../entities/lead-client';

/** The choice «Створити нову картку»; any other choice is the id of a client card. */
export const newClient = 'new';

export interface LeadConversionForm {
  readonly taxCode: string;
  /** Null until the person chooses: a match is never chosen for them. */
  readonly choice: string | null;
  /** «Це інша компанія»: a new card although a similar one exists. */
  readonly confirmNew: boolean;
  readonly responsibleUserId: number | null;
}

export type LeadConversionErrors = Partial<
  Readonly<Record<'taxCode' | 'choice' | 'confirmNew' | 'responsibleUserId', string>>
>;

export const emptyLeadConversionForm: LeadConversionForm = {
  taxCode: '',
  choice: null,
  confirmNew: false,
  responsibleUserId: null,
};

const taxCodeMaxLength = 80;

/** With no match there is nothing to choose: a new card. */
export const chosenClient = (form: LeadConversionForm, matches: LeadClientMatches) =>
  form.choice ?? (matches.items.length === 0 ? newClient : null);

/** Why a new card may not be made (LEAD-003 R-04); null when it may. */
export function newClientRefusal(matches: LeadClientMatches): string | null {
  const same = matches.items.find((match) => match.isSame);
  return same ? `Клієнт «${same.name}» уже є, друга картка не створюється.` : null;
}

/** The same rules as on the server, which checks them again on saving. */
export function leadConversionErrors(
  form: LeadConversionForm,
  matches: LeadClientMatches,
): LeadConversionErrors {
  const choice = chosenClient(form, matches);
  const isNew = choice === newClient;
  const card = matches.items.find((match) => match.customerId === choice);
  return {
    ...(form.taxCode.trim().length > taxCodeMaxLength && {
      taxCode: `ЄДРПОУ / ІПН до ${taxCodeMaxLength} символів.`,
    }),
    ...((isNew ? newClientRefusal(matches) !== null : !card?.active) && {
      choice: 'Оберіть картку клієнта.',
    }),
    ...(isNew &&
      matches.items.length > 0 &&
      !form.confirmNew && { confirmNew: 'Підтвердьте, що це інша компанія.' }),
    ...(matches.needsResponsible &&
      form.responsibleUserId === null && {
        responsibleUserId: 'Оберіть відповідального менеджера.',
      }),
  };
}

export function toLeadConversion(
  form: LeadConversionForm,
  matches: LeadClientMatches,
): LeadConversion {
  const choice = chosenClient(form, matches);
  const isNew = choice === newClient;
  return {
    customerId: isNew ? null : choice,
    taxCode: form.taxCode.trim(),
    responsibleUserId: matches.needsResponsible ? form.responsibleUserId : null,
    confirmNew: isNew && form.confirmNew,
  };
}
