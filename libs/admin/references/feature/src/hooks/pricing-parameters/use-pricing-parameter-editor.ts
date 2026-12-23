import {
  useCreatePricingParameterMutation,
  useUpdatePricingParameterMutation,
} from '@admin/references/data-access';
import {
  createPricingParameterFormValues,
  pricingParameterBody,
  validatePricingParameter,
} from '@admin/references/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, isAdminApiError } from '@admin/shared/api-client';
import { useState } from 'react';

import type {
  PricingEditorMode,
  PricingParameter,
  PricingParameterField,
  PricingParameterFieldErrors,
} from '@admin/references/model';

export function usePricingParameterEditor(
  initialMode: PricingEditorMode,
  parameter: PricingParameter | null,
  newSortOrder: number,
  onSaved: (message: string) => void,
) {
  const [mode, setMode] = useState(initialMode);
  const [values, setValues] = useState(() => createPricingParameterFormValues(parameter));
  const [errors, setErrors] = useState<PricingParameterFieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const { notice, showNotice } = useSavedNotice();
  // A new record becomes an edit of itself once saved, so a second press never adds a copy.
  const [savedId, setSavedId] = useState(parameter?.id ?? null);
  const [sortOrder] = useState(parameter?.sortOrder ?? newSortOrder);
  const [create, createState] = useCreatePricingParameterMutation();
  const [update, updateState] = useUpdatePricingParameterMutation();
  const saving = createState.isLoading || updateState.isLoading;

  function change(field: PricingParameterField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function save() {
    if (saving || mode === 'view') return;
    const validation = validatePricingParameter(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setMessage(null);
    try {
      const body = pricingParameterBody(values, sortOrder);
      if (savedId !== null) await update({ id: savedId, body }).unwrap();
      else setSavedId(await create({ code: values.code.trim(), ...body }).unwrap());
      setMode('edit');
      showNotice('Параметр збережено.');
      onSaved('Параметр збережено.');
    } catch (error) {
      if (isAdminApiError(error)) setErrors(error.fieldErrors);
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти параметр.'));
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
