import { formatSalaryMoney, formatSalaryPercent } from '@admin/manager-payroll/model';
import {
  ReferenceDetailsList,
  ReferenceEditorDrawer,
  ReferenceFormSection,
} from '@admin/references/ui';
import { monthTitle } from '@admin/shared/ui';
import { Alert, Stack, TextField } from '@mui/material';

import { useRatesForm } from './use-rates-form';

import type { PayrollMonth } from '@admin/manager-payroll/model';

interface Props {
  month: PayrollMonth;
  onClose: () => void;
}

/** «Ставки»: one percent and one fixed part for every manager; paid salaries keep theirs. */
export function RatesDrawer({ month, onClose }: Props) {
  const rates = useRatesForm(month);
  const { form, errors, saving } = rates;
  return (
    <ReferenceEditorDrawer
      titleId="payroll-rates-title"
      title="Ставки"
      description="Однакові для всіх менеджерів, діють з обраного місяця. Уже виплачені зарплати не змінюються."
      formId="payroll-rates-form"
      paperWidth={480}
      readOnly={false}
      saving={saving}
      notice={rates.notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={rates.submit}
    >
      <Stack sx={{ gap: 2 }}>
        {rates.error && <Alert severity="error">{rates.error}</Alert>}
        <ReferenceFormSection title="Нові ставки">
          <Stack sx={{ gap: 2 }}>
            <TextField
              type="month"
              label="Діють з місяця"
              required
              value={form.fromMonth}
              disabled={saving}
              error={Boolean(errors.fromMonth)}
              helperText={errors.fromMonth}
              slotProps={{ inputLabel: { shrink: true } }}
              onChange={(event) => rates.change({ fromMonth: event.target.value })}
            />
            <TextField
              label="Відсоток від угод, %"
              required
              value={form.commissionPercent}
              disabled={saving}
              error={Boolean(errors.commissionPercent)}
              helperText={errors.commissionPercent}
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              onChange={(event) => rates.change({ commissionPercent: event.target.value })}
            />
            <TextField
              label="Фіксована частина за повний місяць, грн"
              required
              value={form.fixedAmount}
              disabled={saving}
              error={Boolean(errors.fixedAmount)}
              helperText={errors.fixedAmount}
              slotProps={{ htmlInput: { inputMode: 'decimal' } }}
              onChange={(event) => rates.change({ fixedAmount: event.target.value })}
            />
          </Stack>
        </ReferenceFormSection>
        {rates.history.length > 0 && (
          <ReferenceFormSection title="Історія">
            <ReferenceDetailsList
              items={rates.history.map((item) => ({
                label: `Від місяця: ${monthTitle(item.fromMonth)}`,
                value: `${formatSalaryPercent(item.commissionPercent)} + ${formatSalaryMoney(item.fixedAmount)}`,
                mono: true,
              }))}
            />
          </ReferenceFormSection>
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
