import { formatSalaryMoney, formatSalaryPercent } from '@admin/manager-payroll/model';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Collapse, IconButton, Stack, TableCell, TableRow, Typography } from '@mui/material';
import { useState } from 'react';

import { SalaryDeals } from './salary-deals';
import { SalaryPayoutCell } from './salary-payout-cell';

import type { ManagerSalary } from '@admin/manager-payroll/model';

interface Props {
  salary: ManagerSalary;
  onPay: (userId: number) => void;
}

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

function SumCell({ value, note, bold }: { value: number; note?: string; bold?: boolean }) {
  return (
    <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
      <Typography variant="body2" sx={{ ...mono, fontWeight: bold ? 700 : 400 }}>
        {formatSalaryMoney(value)}
      </Typography>
      {note && (
        <Typography color="text.secondary" component="p" variant="caption">
          {note}
        </Typography>
      )}
    </TableCell>
  );
}

/** A manager's month: the sums (R-01–R-03), the payout, and under them the deals. */
export function SalaryRow({ salary, onPay }: Props) {
  const [open, setOpen] = useState(false);
  const dealsId = `salary-deals-${salary.userId}`;
  return (
    <>
      <TableRow hover sx={{ '& > td': { borderBottom: 0 } }}>
        <TableCell>
          <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
            <IconButton
              aria-controls={dealsId}
              aria-expanded={open}
              aria-label={`Угоди: ${salary.name}`}
              size="small"
              onClick={() => setOpen(!open)}
            >
              <ExpandMoreIcon
                sx={{
                  transform: open ? 'none' : 'rotate(-90deg)',
                  transition: (theme) => theme.transitions.create('transform'),
                }}
              />
            </IconButton>
            <Stack>
              <Typography sx={{ fontWeight: 600 }} variant="body2">
                {salary.name}
              </Typography>
              <Typography color="text.secondary" variant="caption">
                Угод: {salary.deals.length}
              </Typography>
            </Stack>
          </Stack>
        </TableCell>
        <SumCell value={salary.salesTotal} />
        <SumCell
          value={salary.base}
          note={
            salary.retroBonusTotal > 0
              ? `− ретробонус ${formatSalaryMoney(salary.retroBonusTotal)}`
              : undefined
          }
        />
        <SumCell value={salary.commission} note={formatSalaryPercent(salary.commissionPercent)} />
        <SumCell
          value={salary.fixedPart}
          note={`${salary.workedDays} з ${salary.workDays} робочих днів`}
        />
        <SumCell bold value={salary.accrued} />
        <TableCell align="right">
          <SalaryPayoutCell salary={salary} onPay={onPay} />
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={7} id={dealsId} sx={{ py: 0 }}>
          <Collapse in={open} unmountOnExit>
            <SalaryDeals deals={salary.deals} name={salary.name} />
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}
