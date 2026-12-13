import { dealFormTotal, formatDealMoney } from '@admin/deals/model';
import { ReferenceFormSection } from '@admin/references/ui';
import { Box, Stack, TextField } from '@mui/material';

import { DealCustomerField } from './deal-customer-field';
import { DealLinesEditor } from './deal-lines-editor';
import { DealNameField } from './deal-name-field';
import { DealStageFields } from './deal-stage-fields';

import type { DealEditor } from '../editor/use-deal-editor';
import type { DealFormValues } from '@admin/deals/model';

const twoColumns = { display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } };

/** The form of «Нова угода» and «Редагувати» (DEAL-002): the fields an imported deal has. */
export function DealFormFields({ editor }: { editor: DealEditor }) {
  const { values, errors, saving, names } = editor;
  const set = (patch: Partial<DealFormValues>) => editor.change({ ...values, ...patch });
  const hasLines = values.lines.length > 0;

  return (
    <Stack sx={{ gap: 2 }}>
      <ReferenceFormSection title="Угода">
        <TextField
          label="Назва"
          required
          autoFocus
          value={values.title}
          disabled={saving}
          error={Boolean(errors.title)}
          helperText={errors.title}
          slotProps={{ htmlInput: { maxLength: 500 } }}
          onChange={(event) => set({ title: event.target.value })}
        />
        <DealCustomerField
          value={values.customer}
          unlinkedName={values.customer ? null : values.unlinkedCustomerName}
          options={editor.customers}
          required={editor.customerRequired}
          error={errors.customer}
          disabled={saving}
          onSearch={editor.searchCustomers}
          onChange={(customer) => set({ customer })}
        />
        <DealNameField
          label="Відповідальний"
          value={values.responsibleName}
          names={names.responsibleNames}
          disabled={saving}
          onChange={(responsibleName) => set({ responsibleName })}
        />
      </ReferenceFormSection>
      <DealStageFields editor={editor} />
      <ReferenceFormSection title={`Товари (${values.lines.length})`}>
        <DealLinesEditor
          lines={values.lines}
          currency={values.currency}
          error={errors.lines}
          disabled={saving}
          onChange={(lines) => set({ lines })}
        />
        <Box sx={twoColumns}>
          <TextField
            label="Сума"
            value={
              hasLines ? formatDealMoney(dealFormTotal(values), values.currency) : values.total
            }
            disabled={saving || hasLines}
            error={Boolean(errors.total)}
            helperText={errors.total ?? (hasLines ? 'Сума товарів' : 'Без товарів — введіть суму')}
            slotProps={{ htmlInput: { inputMode: 'decimal' } }}
            onChange={(event) => set({ total: event.target.value })}
          />
          <TextField
            label="Валюта"
            value={values.currency}
            disabled={saving}
            error={Boolean(errors.currency)}
            helperText={errors.currency}
            slotProps={{ htmlInput: { maxLength: 3 } }}
            onChange={(event) => set({ currency: event.target.value.toUpperCase() })}
          />
        </Box>
      </ReferenceFormSection>
      <ReferenceFormSection title="Коментар">
        <TextField
          label="Коментар"
          multiline
          minRows={3}
          value={values.comment}
          disabled={saving}
          slotProps={{ htmlInput: { maxLength: 10000 } }}
          onChange={(event) => set({ comment: event.target.value })}
        />
      </ReferenceFormSection>
    </Stack>
  );
}
