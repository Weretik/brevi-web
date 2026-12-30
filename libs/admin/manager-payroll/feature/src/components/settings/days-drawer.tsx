import { ReferenceEditorDrawer, ReferenceFormSection } from '@admin/references/ui';
import { monthTitle } from '@admin/shared/ui';
import { Alert, Stack, TextField } from '@mui/material';

import { useDaysForm } from './use-days-form';

import type { PayrollMonth } from '@admin/manager-payroll/model';

interface Props {
  month: PayrollMonth;
  onClose: () => void;
}

/** «Робочі дні»: working days of the month and the days each manager worked; a paid manager is frozen. */
export function DaysDrawer({ month, onClose }: Props) {
  const days = useDaysForm(month);
  return (
    <ReferenceEditorDrawer
      titleId="payroll-days-title"
      title="Робочі дні"
      description={`${monthTitle(month.month)}. Фіксована частина = сума за повний місяць ÷ робочі дні × відпрацьовані.`}
      formId="payroll-days-form"
      paperWidth={480}
      readOnly={false}
      saving={days.saving}
      notice={days.notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={days.submit}
    >
      <Stack sx={{ gap: 2 }}>
        {days.error && <Alert severity="error">{days.error}</Alert>}
        <ReferenceFormSection title="Місяць">
          <TextField
            label="Робочих днів у місяці"
            required
            value={days.form.workDays}
            disabled={days.saving}
            error={Boolean(days.errors?.workDays)}
            helperText={days.errors?.workDays}
            slotProps={{ htmlInput: { inputMode: 'numeric' } }}
            onChange={(event) => days.setWorkDays(event.target.value)}
          />
        </ReferenceFormSection>
        <ReferenceFormSection title="Відпрацьовано">
          <Stack sx={{ gap: 2 }}>
            {month.managers.map(({ userId, name, payout, workedDays }) => (
              <TextField
                key={userId}
                label={name}
                value={payout ? workedDays : (days.form.worked[userId] ?? '')}
                disabled={days.saving || payout !== null}
                error={Boolean(days.errors?.worked[userId])}
                helperText={
                  days.errors?.worked[userId] ??
                  (payout ? 'Зарплату виплачено, дні не змінюються' : 'Порожньо — повний місяць')
                }
                slotProps={{ htmlInput: { inputMode: 'numeric' } }}
                onChange={(event) => days.setWorked(userId, event.target.value)}
              />
            ))}
          </Stack>
        </ReferenceFormSection>
      </Stack>
    </ReferenceEditorDrawer>
  );
}
