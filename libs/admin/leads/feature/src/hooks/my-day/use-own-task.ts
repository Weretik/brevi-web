import { useCreateMyDayTaskMutation } from '@admin/leads/data-access';
import { todayDateInput, validateOwnTaskForm } from '@admin/leads/model';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { OwnTaskFormValues } from '@admin/leads/model';

const blank = (): OwnTaskFormValues => ({ title: '', date: todayDateInput(new Date()) });

/** «Мої нагадування собі»: the inline form; one save at a time, then it empties for the next one. */
export function useOwnTask(notify: (message: string) => void) {
  const [values, setValues] = useState<OwnTaskFormValues>(blank);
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
      setValues(blank());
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
    change: setValues,
    submit: () => void submit(),
  };
}
