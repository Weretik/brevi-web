import {
  formatSalaryDay,
  formatSalaryMoney,
  payoutExpenseNotes,
} from '@admin/manager-payroll/model';
import { usePageRights } from '@admin/shared/ui';
import { Button, Stack, Typography } from '@mui/material';

import { PayoutCancelDialog } from '../payout/payout-cancel-dialog';
import { usePayoutCancel } from '../payout/use-payout-cancel';

import type { ManagerSalary } from '@admin/manager-payroll/model';

interface Props {
  salary: ManagerSalary;
  onPay: (userId: number) => void;
}

/** «Виплатити», or the payout with the day, who marked it and what is wrong with its expense. */
export function SalaryPayoutCell({ salary, onPay }: Props) {
  const { canCreate, canDelete } = usePageRights();
  const cancel = usePayoutCancel(salary.payout?.id ?? null);
  const { payout } = salary;
  if (!payout) {
    if (salary.accrued <= 0 || !canCreate)
      return (
        <Typography color="text.secondary" variant="body2">
          Не виплачено
        </Typography>
      );
    return (
      <Button
        aria-label={`Виплатити: ${salary.name}`}
        variant="outlined"
        onClick={() => onPay(salary.userId)}
      >
        Виплатити
      </Button>
    );
  }
  const note = payoutExpenseNotes[payout.expense];
  return (
    <Stack sx={{ alignItems: 'flex-end' }}>
      <Typography sx={{ whiteSpace: 'nowrap' }} variant="body2">
        Виплачено {formatSalaryMoney(payout.amount)}
      </Typography>
      <Typography color="text.secondary" variant="caption">
        {formatSalaryDay(payout.paidOn)} · {payout.paidBy}
      </Typography>
      {note && (
        <Typography
          color={payout.expense === 'Voided' ? 'error.main' : 'text.secondary'}
          variant="caption"
        >
          {note}
        </Typography>
      )}
      {canDelete && (
        <Button
          aria-label={`Скасувати виплату: ${salary.name}`}
          color="error"
          size="small"
          onClick={cancel.start}
        >
          Скасувати виплату
        </Button>
      )}
      <PayoutCancelDialog cancel={cancel} salary={salary} />
    </Stack>
  );
}
