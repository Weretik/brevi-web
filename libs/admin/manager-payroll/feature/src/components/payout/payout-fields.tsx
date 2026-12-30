import { earliestPayday } from '@admin/manager-payroll/model';
import { ReferenceFormSection } from '@admin/references/ui';
import { Alert, MenuItem, Stack, TextField } from '@mui/material';

import type { PayoutEditor } from './use-payout-form';
import type { PayoutOptions } from '@admin/manager-payroll/model';

/** The day, the account and the category of the expense «Бухгалтерія» gets. */
export function PayoutFields({
  editor,
  options,
}: {
  editor: PayoutEditor;
  options: PayoutOptions;
}) {
  const { form, errors, saving } = editor;
  if (options.accounts.length === 0 || options.categories.length === 0)
    return (
      <Alert severity="warning">
        У «Бухгалтерії» немає активного рахунку в гривні або категорії витрат.
      </Alert>
    );
  return (
    <ReferenceFormSection title="Витрата в «Бухгалтерії»">
      <Stack sx={{ gap: 2 }}>
        <TextField
          type="date"
          label="Дата виплати"
          required
          value={form.paidOn}
          disabled={saving}
          error={Boolean(errors.paidOn)}
          helperText={errors.paidOn}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min: earliestPayday(options, form.accountId), max: editor.today },
          }}
          onChange={(event) => editor.change({ paidOn: event.target.value })}
        />
        <TextField
          select
          label="Рахунок"
          slotProps={{ inputLabel: { required: true } }}
          value={form.accountId}
          disabled={saving}
          error={Boolean(errors.accountId)}
          helperText={errors.accountId}
          onChange={(event) => editor.change({ accountId: event.target.value })}
        >
          {options.accounts.map(({ id, name }) => (
            <MenuItem key={id} value={id}>
              {name}
            </MenuItem>
          ))}
        </TextField>
        <TextField
          select
          label="Категорія"
          slotProps={{ inputLabel: { required: true } }}
          value={form.categoryId}
          disabled={saving}
          error={Boolean(errors.categoryId)}
          helperText={errors.categoryId}
          onChange={(event) => editor.change({ categoryId: event.target.value })}
        >
          {options.categories.map(({ id, name, parentName }) => (
            <MenuItem key={id} value={id}>
              {parentName ? `${parentName} › ${name}` : name}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
    </ReferenceFormSection>
  );
}
