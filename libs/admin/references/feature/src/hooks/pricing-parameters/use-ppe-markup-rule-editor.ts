import {
  useCreatePpeMarkupRuleMutation,
  useUpdatePpeMarkupRuleMutation,
} from '@admin/references/data-access';
import {
  createPpeMarkupRuleFormValues,
  ppeMarkupRuleBody,
  validatePpeMarkupRule,
} from '@admin/references/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, isAdminApiError } from '@admin/shared/api-client';
import { useState } from 'react';

import type {
  PpeMarkupRule,
  PpeMarkupRuleField,
  PpeMarkupRuleFieldErrors,
  PricingEditorMode,
} from '@admin/references/model';

export function usePpeMarkupRuleEditor(
  initialMode: PricingEditorMode,
  rule: PpeMarkupRule | null,
  newSortOrder: number,
  onSaved: (message: string) => void,
) {
  const [mode, setMode] = useState(initialMode);
  const [values, setValues] = useState(() => createPpeMarkupRuleFormValues(rule));
  const [errors, setErrors] = useState<PpeMarkupRuleFieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const { notice, showNotice } = useSavedNotice();
  // A new record becomes an edit of itself once saved, so a second press never adds a copy.
  const [savedId, setSavedId] = useState(rule?.id ?? null);
  const [sortOrder] = useState(rule?.sortOrder ?? newSortOrder);
  const [create, createState] = useCreatePpeMarkupRuleMutation();
  const [update, updateState] = useUpdatePpeMarkupRuleMutation();
  const saving = createState.isLoading || updateState.isLoading;

  function change(field: PpeMarkupRuleField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function save() {
    if (saving || mode === 'view') return;
    const validation = validatePpeMarkupRule(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setMessage(null);
    try {
      const body = ppeMarkupRuleBody(values, sortOrder);
      if (savedId !== null) await update({ id: savedId, body }).unwrap();
      else setSavedId(await create({ name: values.name.trim(), ...body }).unwrap());
      setMode('edit');
      showNotice('Правило збережено.');
      onSaved('Правило збережено.');
    } catch (error) {
      if (isAdminApiError(error)) setErrors(error.fieldErrors);
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти правило.'));
    }
  }

  return {
    mode,
    values,
    errors,
    message,
    notice,
    saving,
    change,
    save,
    enableEditing: () => setMode('edit'),
  };
}
