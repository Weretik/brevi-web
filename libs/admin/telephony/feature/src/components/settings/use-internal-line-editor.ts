import { adminApiErrorMessage } from '@admin/shared/api-client';
import {
  useCreateInternalLineMutation,
  useDeleteInternalLineMutation,
  useUpdateInternalLineMutation,
} from '@admin/telephony/data-access';
import { internalLineErrors } from '@admin/telephony/model';
import { useState } from 'react';

import type { InternalLine, InternalLineForm } from '@admin/telephony/model';

/** What the drawer opens on: an existing line, or a new one (maybe with a number from «Без менеджера»). */
export type InternalLineTarget = { line: InternalLine } | { number: string };

/**
 * State and actions of the internal number drawer (TEL-001 R-09): a new line starts editable, an existing one
 * read-only until «Редагувати». Every mutation has a pending lock; the server's Ukrainian text is shown as it is.
 */
export function useInternalLineEditor(target: InternalLineTarget, onDone: () => void) {
  const existing = 'line' in target ? target.line : null;
  const [editing, setEditing] = useState(existing === null);
  const [values, setValues] = useState<InternalLineForm>({
    number: existing?.number ?? ('number' in target ? target.number : ''),
    staffUserId: existing?.staffUserId ?? 0,
  });
  const [touched, setTouched] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [create, created] = useCreateInternalLineMutation();
  const [update, updated] = useUpdateInternalLineMutation();
  const [remove, removed] = useDeleteInternalLineMutation();
  const saving = created.isLoading || updated.isLoading || removed.isLoading;
  const errors = touched ? internalLineErrors(values) : {};

  async function run(action: () => Promise<unknown>) {
    setMessage(null);
    try {
      await action();
      onDone();
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти внутрішній номер.'));
    }
  }

  async function save() {
    setTouched(true);
    if (saving || Object.keys(internalLineErrors(values)).length > 0) return;
    await run(() =>
      existing
        ? update({ id: existing.id, staffUserId: values.staffUserId }).unwrap()
        : create({ number: values.number.trim(), staffUserId: values.staffUserId }).unwrap(),
    );
  }

  async function deleteLine() {
    if (!existing || saving) return;
    await run(() => remove(existing.id).unwrap());
  }

  return {
    existing,
    editing,
    values,
    errors,
    message,
    saving,
    enableEditing: () => setEditing(true),
    change: (patch: Partial<InternalLineForm>) =>
      setValues((current) => ({ ...current, ...patch })),
    save,
    deleteLine,
  };
}
