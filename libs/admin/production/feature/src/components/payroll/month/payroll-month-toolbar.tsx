import { payrollCsv } from '@admin/production/model';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import UploadFileOutlinedIcon from '@mui/icons-material/UploadFileOutlined';
import { Button, Stack } from '@mui/material';

import { downloadCsv } from '../../../hooks/files/download-csv';

import type { PayrollMonth, PayrollMonthRights } from '@admin/production/model';
import type { ReactNode } from 'react';

/** The period switch and the month actions: mark a day, add or import payments, Excel, close. */
export function PayrollMonthToolbar({
  month,
  permissions,
  stepper,
  onMarkDay,
  onAddPayment,
  onImportPayments,
  onClose,
}: {
  month: PayrollMonth;
  permissions: PayrollMonthRights;
  stepper: ReactNode;
  onMarkDay?: () => void;
  onAddPayment: () => void;
  /** «Імпорт виплат» of the old «Цех» (PRD-D79). */
  onImportPayments: () => void;
  onClose: () => void;
}) {
  return (
    <Stack
      direction={{ xs: 'column', md: 'row' }}
      sx={{ gap: 1, justifyContent: 'space-between', alignItems: { md: 'center' } }}
    >
      {stepper}
      <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
        {onMarkDay && (
          <Button variant="outlined" onClick={onMarkDay}>
            Відмітити день
          </Button>
        )}
        {permissions.canPay && (
          <Button variant="outlined" startIcon={<AddOutlinedIcon />} onClick={onAddPayment}>
            Додати виплату
          </Button>
        )}
        {permissions.canPay && (
          <Button
            variant="outlined"
            startIcon={<UploadFileOutlinedIcon />}
            onClick={onImportPayments}
          >
            Імпорт виплат
          </Button>
        )}
        <Button
          variant="outlined"
          startIcon={<DownloadOutlinedIcon />}
          disabled={month.lines.length === 0}
          onClick={() => downloadCsv(payrollCsv(month), `zarplata-${month.month}.csv`)}
        >
          Excel
        </Button>
        {permissions.canClose && (
          <Button variant="contained" startIcon={<LockOutlinedIcon />} onClick={onClose}>
            Закрити місяць
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
