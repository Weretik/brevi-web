import { useUpdateBankStatementLineMutation } from '@admin/accounting/data-access';
import {
  bankLineBody,
  counterpartyDefaultCategory,
  createBankLineFormValues,
  validateBankLine,
} from '@admin/accounting/model';
import { useSavedNotice } from '@admin/references/ui';
import { adminApiErrorMessage, isAdminApiError } from '@admin/shared/api-client';
import { useState } from 'react';

import { useFinanceLegalEntities } from '../counterparties/use-finance-legal-entities';

import type {
  BankLineField,
  BankLineFieldErrors,
  BankLineFormValues,
  BankStatementLine,
  FinanceCategory,
} from '@admin/accounting/model';

/**
 * The side panel of one line: category, counterparty or a one-off name, texts and «Проводити». A picked counterparty
 * with a default category fills an empty category.
 */
export function useBankLineEditor(
  statementId: string,
  line: BankStatementLine,
  categories: readonly FinanceCategory[],
  onSaved: (message: string) => void,
) {
  const [values, setValues] = useState(() => createBankLineFormValues(line));
  const [errors, setErrors] = useState<BankLineFieldErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const { notice: savedNotice, showNotice } = useSavedNotice();
  const [update, updateState] = useUpdateBankStatementLineMutation();
  const legalEntities = useFinanceLegalEntities(values, line);

  function change<Field extends BankLineField>(field: Field, value: BankLineFormValues[Field]) {
    setValues((current) => {
      const next = {
        ...current,
        ...(field === 'counterparty' ? { legalEntityId: undefined } : {}),
        [field]: value,
      };
      if (field === 'rootId') return { ...next, subcategoryId: '' };
      if (field === 'counterparty' && !current.rootId && line.type) {
        const category = counterpartyDefaultCategory(
          categories,
          next.counterparty,
          'Current',
          line.type,
        );
        if (category) return { ...next, ...category };
      }
      return next;
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  async function save() {
    if (updateState.isLoading) return;
    const validation = validateBankLine(values);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setMessage(null);
    try {
      const body = bankLineBody(legalEntities.withEntity(values), line);
      const saved = await update({ statementId, lineId: line.id, body }).unwrap();
      const text = `Рядок ${line.rowNumber} збережено.`;
      setValues(createBankLineFormValues(saved));
      showNotice(text);
      onSaved(text);
    } catch (error) {
      if (isAdminApiError(error)) setErrors(error.fieldErrors as BankLineFieldErrors);
      setMessage(adminApiErrorMessage(error, 'Не вдалося зберегти рядок.'));
    }
  }

  return {
    values,
    errors,
    legalEntities: legalEntities.options,
    message,
    savedNotice,
    saving: updateState.isLoading,
    change,
    save,
  };
}
