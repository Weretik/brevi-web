import { useSaveFabricNormMutation } from '@admin/production/data-access';
import {
  createFabricNormFormValues,
  fabricNormBody,
  validateFabricNorm,
} from '@admin/production/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage } from '@admin/shared/api-client';
import { useState } from 'react';

import type { ProductionEditorMode } from '../staff/use-workshop-employee-editor';
import type { FabricNormErrors, FabricNormField, FabricNormRow } from '@admin/production/model';

export function useFabricNormEditor(
  initialMode: Exclude<ProductionEditorMode, 'create'>,
  row: FabricNormRow,
  onSaved: (message: string) => void,
) {
  const [mode, setMode] = useState(initialMode);
  const [values, setValues] = useState(() => createFabricNormFormValues(row.norm));
  const [errors, setErrors] = useState<FabricNormErrors>({});
  const { notice, showNotice } = useSavedNotice();
  const [message, setMessage] = useState<string | null>(null);
  const [saveNorm, state] = useSaveFabricNormMutation();

  function change(field: FabricNormField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined, norm: undefined }));
  }

  async function save() {
    if (state.isLoading || mode === 'view') return;
    const validation = validateFabricNorm(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setMessage(null);
    try {
      const saved = await saveNorm({
        modelCode: row.modelCode,
        norm: fabricNormBody(values),
      }).unwrap();
      setValues(createFabricNormFormValues(saved.norm));
      const text = `Норму ${row.modelCode} збережено.`;
      showNotice(text);
      onSaved(text);
    } catch (error) {
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти норму.'));
    }
  }

  return {
    mode,
    values,
    errors,
    message,
    notice,
    saving: state.isLoading,
    change,
    save,
    enableEditing: () => setMode('edit'),
  };
}
