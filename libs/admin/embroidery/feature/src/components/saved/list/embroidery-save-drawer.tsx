import { useSaveEmbroideryCalculationMutation } from '@admin/embroidery/data-access';
import { readEmbroideryCardCustomer } from '@admin/embroidery/model';
import { EmbroiderySaveForm } from '@admin/embroidery/ui';
import { ReferenceEditorDrawer, useSavedNotice } from '@admin/references/ui';
import { Alert, Stack } from '@mui/material';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';

import { useEmbroideryCustomers } from '../../../hooks/saved/use-embroidery-customers';

import type {
  EmbroideryCalculationRequest,
  EmbroideryPrice,
  EmbroiderySavedSummary,
} from '@admin/embroidery/model';
import type { EmbroiderySaveValues } from '@admin/embroidery/ui';

interface Props {
  request: EmbroideryCalculationRequest;
  /** The current prices; the person keeps one category. */
  prices: readonly EmbroideryPrice[];
  onClose: () => void;
  onSaved: (summary: EmbroiderySavedSummary) => void;
}

/**
 * «Зберегти розрахунок»: the server prices the same form again with the current rates and keeps only the chosen
 * category's price.
 */
export function EmbroiderySaveDrawer({ request, prices, onClose, onSaved }: Props) {
  // «Новий розрахунок» on a client card: the calculation is saved for that client (правка 19.12 п.55).
  const location = useLocation();
  const [values, setValues] = useState<EmbroiderySaveValues>(() => ({
    name: '',
    customer: readEmbroideryCardCustomer(location.state),
    category: prices[0]?.name ?? '',
  }));
  const customers = useEmbroideryCustomers(true);
  const [save, state] = useSaveEmbroideryCalculationMutation();

  const { notice, showNotice } = useSavedNotice();
  // Each save makes a new calculation, so «Зберегти» waits for a change after a success.
  const [savedInput, setSavedInput] = useState<string | null>(null);
  const input = {
    name: values.name,
    customerPublicId: values.customer?.publicId ?? null,
    calculation: request,
    category: values.category,
  };
  const inputText = JSON.stringify(input);

  const submit = async () => {
    const result = await save(input);
    if (!('data' in result && result.data)) return;
    setSavedInput(inputText);
    showNotice(`Розрахунок збережено як ${result.data.summary.number}.`);
    onSaved(result.data.summary);
  };

  return (
    <ReferenceEditorDrawer
      titleId="embroidery-save-title"
      title="Зберегти розрахунок"
      description="Збережеться ціна обраної категорії зі ставками, як зараз; пізніше вона не зміниться."
      formId="embroidery-save-form"
      paperWidth={440}
      readOnly={false}
      saving={state.isLoading}
      saveDisabled={savedInput === inputText}
      notice={notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={submit}
    >
      <Stack sx={{ gap: 2 }}>
        {state.isError && (
          <Alert severity="error">
            {(state.error as { message?: string } | undefined)?.message ??
              'Не вдалося зберегти розрахунок.'}
          </Alert>
        )}
        <EmbroiderySaveForm
          values={values}
          prices={prices}
          disabled={state.isLoading}
          customers={customers.options}
          onCustomerSearch={customers.search}
          onChange={setValues}
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
