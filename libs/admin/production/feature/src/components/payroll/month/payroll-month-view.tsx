import { useImportPayrollPaymentsMutation } from '@admin/production/data-access';
import {
  formatWorkMonth,
  parsePayrollPaymentImportFile,
  payrollMonthPeople,
  payrollMonthPermissions,
} from '@admin/production/model';
import { PayrollMonthKpis } from '@admin/production/ui';
import { usePageRights } from '@admin/shared/ui';
import { Alert, Stack } from '@mui/material';
import { useMemo, useState } from 'react';

import { PayrollMonthDialogs } from './payroll-month-dialogs';
import { PayrollMonthNotices } from './payroll-month-notices';
import { PayrollMonthToolbar } from './payroll-month-toolbar';
import { PayrollPaymentsSection } from './payroll-payments-section';
import { PayrollPeopleSection } from './payroll-people-section';
import { usePayrollMonthActions } from '../../../hooks/payroll/use-payroll-month-actions';
import { ProductionImportDrawer } from '../../import/production-import-drawer';
import { PayrollEmployeeDrawer } from '../employee/payroll-employee-drawer';
import { PayrollAdjustmentDrawer, PayrollPaymentDrawer } from '../employee/payroll-entry-drawers';

import type { PayrollLine, PayrollMonth } from '@admin/production/model';
import type { ReactNode } from 'react';

export type PayrollSection = 'people' | 'payments';

interface Props {
  month: PayrollMonth;
  section: PayrollSection;
  /** The page's period switch; sits left of the actions. */
  stepper: ReactNode;
  /** Opens «Відмітити день»; only given to a person who may record hours. */
  onMarkDay?: () => void;
  onMessage: (message: string) => void;
}

type Panel = 'payment' | 'adjustment' | 'import';

/** «Місяць» and «Виплати» of the month pulse: totals, the table or the payments, and closing. */
export function PayrollMonthView({ month, section, stepper, onMarkDay, onMessage }: Props) {
  const label = formatWorkMonth(month.month);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [open, setOpen] = useState<PayrollLine | null>(null);
  const actions = usePayrollMonthActions(month, onMessage);
  const [importPayments] = useImportPayrollPaymentsMutation();
  const people = useMemo(() => payrollMonthPeople(month), [month]);
  const rights = usePageRights();
  const permissions = payrollMonthPermissions(month.permissions, rights);
  const saved = (text: string) => {
    setPanel(null);
    onMessage(text);
  };

  return (
    <Stack sx={{ gap: 2 }}>
      <PayrollMonthToolbar
        month={month}
        permissions={permissions}
        stepper={stepper}
        onMarkDay={onMarkDay}
        onAddPayment={() => setPanel('payment')}
        onImportPayments={() => setPanel('import')}
        onClose={() => actions.setConfirm('close')}
      />
      <PayrollMonthNotices
        month={month}
        permissions={permissions}
        onReopen={() => actions.setConfirm('reopen')}
      />
      {actions.error && <Alert severity="error">{actions.error}</Alert>}
      <PayrollMonthKpis totals={month.totals} />
      {section === 'people' && (
        <PayrollPeopleSection
          month={month}
          people={people}
          canChange={permissions.canChange}
          actions={actions}
          onOpen={setOpen}
          onMessage={onMessage}
          onError={actions.setError}
        />
      )}
      {section === 'payments' && (
        <PayrollPaymentsSection
          month={month}
          permissions={permissions}
          cancel={actions.cancel}
          onAddAdjustment={() => setPanel('adjustment')}
        />
      )}
      {panel === 'payment' && (
        <PayrollPaymentDrawer
          month={month.month}
          monthLabel={label}
          people={people}
          onClose={() => setPanel(null)}
          onSaved={saved}
        />
      )}
      {panel === 'adjustment' && (
        <PayrollAdjustmentDrawer
          month={month.month}
          monthLabel={label}
          people={people}
          onClose={() => setPanel(null)}
          onSaved={saved}
        />
      )}
      {panel === 'import' && (
        <ProductionImportDrawer
          title="Імпорт виплат"
          description="Файл payroll-payments.json зі старого «Цеху»: хто, скільки, коли і за який місяць. Спершу перевіримо, потім збережемо; виплачене не буде боргом."
          keyLabel="Працівник"
          detailLabel="Виплата"
          parse={parsePayrollPaymentImportFile}
          send={(rows, dryRun) => importPayments({ file: rows[0], dryRun }).unwrap()}
          onClose={() => setPanel(null)}
        />
      )}
      {open && (
        <PayrollEmployeeDrawer
          month={month.month}
          monthLabel={label}
          line={open}
          onClose={() => setOpen(null)}
        />
      )}
      <PayrollMonthDialogs label={label} actions={actions} />
    </Stack>
  );
}
