import { formatSalaryMoney, formatSalaryPercent } from '@admin/manager-payroll/model';
import {
  ReferenceDetailsList,
  ReferenceEditorDrawer,
  ReferenceFormSection,
} from '@admin/references/ui';
import { monthTitle } from '@admin/shared/ui';
import { Alert, CircularProgress, Stack } from '@mui/material';

import { PayoutFields } from './payout-fields';
import { usePayoutForm } from './use-payout-form';

import type { ManagerSalary } from '@admin/manager-payroll/model';

interface Props {
  /** `yyyy-mm`. */
  month: string;
  salary: ManagerSalary;
  onClose: () => void;
}

/** «Виплатити»: the whole salary of one manager; once paid, the panel only shows it. */
export function PayoutDrawer({ month, salary, onClose }: Props) {
  const editor = usePayoutForm(month, salary);
  return (
    <ReferenceEditorDrawer
      titleId="payout-title"
      title={`${editor.paid ? 'Виплачено' : 'Виплатити'}: ${salary.name}`}
      description={`${monthTitle(month)}. Після виплати сума та угоди місяця не змінюються.`}
      formId="payout-form"
      paperWidth={560}
      readOnly={editor.paid}
      editLabel={null}
      saving={editor.saving}
      saveDisabled={!editor.options}
      notice={editor.notice}
      submitLabel={`Виплатити ${formatSalaryMoney(salary.accrued)}`}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={editor.submit}
    >
      <Stack sx={{ gap: 2 }}>
        {editor.error && <Alert severity="error">{editor.error}</Alert>}
        <ReferenceFormSection title="Розрахунок">
          <ReferenceDetailsList
            items={[
              { label: 'База', value: formatSalaryMoney(salary.base), mono: true },
              {
                label: `Відсоток, ${formatSalaryPercent(salary.commissionPercent)}`,
                value: formatSalaryMoney(salary.commission),
                mono: true,
              },
              {
                label: `Фіксована частина, ${salary.workedDays} з ${salary.workDays} днів`,
                value: formatSalaryMoney(salary.fixedPart),
                mono: true,
              },
              { label: 'До виплати', value: formatSalaryMoney(salary.accrued), mono: true },
            ]}
          />
        </ReferenceFormSection>
        {editor.loading && <CircularProgress aria-label="Завантаження рахунків" />}
        {!editor.paid && editor.options && (
          <PayoutFields editor={editor} options={editor.options} />
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
