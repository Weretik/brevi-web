import { formatSalaryMoney } from '@admin/manager-payroll/model';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';

import type { PayoutCancel } from './use-payout-cancel';
import type { ManagerSalary } from '@admin/manager-payroll/model';

interface Props {
  salary: ManagerSalary;
  cancel: PayoutCancel;
}

/** Confirmation of «Скасувати виплату»: says what happens to the month and to «Бухгалтерія». */
export function PayoutCancelDialog({ salary, cancel }: Props) {
  return (
    <Dialog
      aria-labelledby="payout-cancel-title"
      open={cancel.open}
      onClose={cancel.busy ? undefined : cancel.close}
    >
      <DialogTitle id="payout-cancel-title">Скасувати виплату?</DialogTitle>
      <DialogContent>
        <DialogContentText>
          {salary.name}, {formatSalaryMoney(salary.payout?.amount ?? 0)}. Витрату в «Бухгалтерії»
          буде анульовано, а зарплата за місяць знову рахуватиметься за поточними угодами.
        </DialogContentText>
        {cancel.error && (
          <Alert severity="error" sx={{ mt: 2 }}>
            {cancel.error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button disabled={cancel.busy} onClick={cancel.close}>
          Залишити
        </Button>
        <Button
          color="error"
          disabled={cancel.busy}
          variant="contained"
          onClick={() => void cancel.confirm()}
        >
          Скасувати виплату
        </Button>
      </DialogActions>
    </Dialog>
  );
}
