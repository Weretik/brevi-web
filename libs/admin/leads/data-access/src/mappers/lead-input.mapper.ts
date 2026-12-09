import { ownTaskDueAt } from '@admin/leads/model';

import type {
  LeadCallFormValues,
  LeadCallResultFormValues,
  NewLeadFormValues,
  OwnTaskFormValues,
} from '@admin/leads/model';
import type { components } from '@admin/shared/contracts';

type Schemas = components['schemas'];

/** `datetime-local` (local time) → ISO with offset; the date is ignored for results that end the work. */
export function toRecordLeadCallInput(
  values: LeadCallFormValues,
  version: number,
): Schemas['RecordLeadCallInput'] {
  const comment = values.comment.trim();
  return {
    resultId: values.resultId ?? 0,
    comment: comment || null,
    nextContactAt: values.nextContactAt ? new Date(values.nextContactAt).toISOString() : null,
    version,
  };
}

export const toSaveLeadCallResultInput = (
  values: LeadCallResultFormValues,
): Schemas['SaveLeadCallResultInput'] => ({
  name: values.name.trim(),
  outcome: values.outcome,
  retryDays: values.outcome === 'Retry' ? Number(values.retryDays) || 1 : null,
  isActive: values.isActive,
  position: Number(values.position) || 0,
});

const text = (value: string) => value.trim() || null;

export const toCreateLeadInput = (
  values: NewLeadFormValues,
  requestId: string,
): Schemas['CreateLeadInput'] => ({
  requestId,
  company: values.company.trim(),
  phone: values.phone.trim(),
  email: text(values.email),
  region: text(values.region),
  industry: text(values.industry),
  whomToCall: text(values.whomToCall),
  comment: text(values.comment),
  takeForMe: values.takeForMe,
});

export const toCreateOwnTaskInput = (
  values: OwnTaskFormValues,
  now: Date,
): Schemas['CreateOwnTaskInput'] => ({
  title: values.title.trim(),
  dueAt: ownTaskDueAt(values.date, now),
  description: null,
});
