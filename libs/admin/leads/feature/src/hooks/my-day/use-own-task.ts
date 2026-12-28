import { useCreateMyDayTaskMutation } from '@admin/leads/data-access';
import { todayDateInput, validateOwnTaskForm } from '@admin/leads/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { OwnTaskFormValues } from '@admin/leads/model';

/**
 * «Мої нагадування собі»: the inline form; one save at a time, then it empties for the next one. The day is the one
 * open on «Мій день» (today when that day has passed) until another is picked.
 */
export function useOwnTask(day: string, notify: (message: string) => void) {
  const [title, setTitle] = useState('');
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const today = todayDateInput(new Date());
  const values: OwnTaskFormValues = { title, date: pickedDate ?? (day < today ? today : day) };
  const [showErrors, setShowErrors] = useState(false);
  const [create, creating] = useCreateMyDayTaskMutation();
  const errors = validateOwnTaskForm(values);

  async function submit() {
    if (creating.isLoading) return;
    if (Object.keys(errors).length) {
      setShowErrors(true);
      return;
    }
    try {
      await create(values).unwrap();
      setTitle('');
      setPickedDate(null);
      setShowErrors(false);
      notify(`Додано: ${values.title.trim()}`);
    } catch (error) {
      notify(adminApiErrorMessage(error, 'Не вдалося додати нагадування.'));
    }
  }

  return {
    values,
    errors,
    showErrors,
    saving: creating.isLoading,
    change: (next: OwnTaskFormValues) => {
      setTitle(next.title);
      if (next.date !== values.date) setPickedDate(next.date);
    },
    submit: () => void submit(),
  };
}
