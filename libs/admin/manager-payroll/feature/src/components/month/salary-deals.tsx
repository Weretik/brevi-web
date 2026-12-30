import { formatSalaryDay, formatSalaryMoney } from '@admin/manager-payroll/model';
import { Box, Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';

import { DealLink } from './deal-link';

import type { SalaryDeal } from '@admin/manager-payroll/model';

const mono = {
  fontFamily: 'var(--admin-font-mono)',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
} as const;

/** The deals of a salary: the sum, the retro bonus taken off once, and the accrual of each (R-02). */
export function SalaryDeals({ deals, name }: { deals: readonly SalaryDeal[]; name: string }) {
  if (deals.length === 0)
    return (
      <Typography color="text.secondary" sx={{ pb: 2, pl: 5 }} variant="body2">
        Угод з передоплатою за цей місяць немає.
      </Typography>
    );
  return (
    <Box sx={{ bgcolor: 'action.hover', borderRadius: 1, mb: 2, overflowX: 'auto' }}>
      <Table aria-label={`Угоди: ${name}`} size="small">
        <TableHead>
          <TableRow>
            <TableCell>Дата</TableCell>
            <TableCell>Угода</TableCell>
            <TableCell>Клієнт</TableCell>
            <TableCell>Передоплата</TableCell>
            <TableCell align="right">Сума угоди</TableCell>
            <TableCell align="right">Ретробонус</TableCell>
            <TableCell align="right">База</TableCell>
            <TableCell align="right">Нарахування</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {deals.map((deal) => (
            <TableRow key={deal.dealId} sx={{ '&:last-of-type td': { borderBottom: 0 } }}>
              <TableCell sx={mono}>{formatSalaryDay(deal.openedOn)}</TableCell>
              <TableCell sx={{ fontWeight: 600 }}>
                <DealLink dealId={deal.dealId} title={deal.title} />
              </TableCell>
              <TableCell>{deal.customerName ?? '—'}</TableCell>
              <TableCell sx={mono}>{formatSalaryDay(deal.prepaidOn)}</TableCell>
              <TableCell align="right" sx={mono}>
                {formatSalaryMoney(deal.total)}
              </TableCell>
              <TableCell align="right" sx={mono}>
                {deal.retroBonus > 0 ? `− ${formatSalaryMoney(deal.retroBonus)}` : '—'}
              </TableCell>
              <TableCell align="right" sx={mono}>
                {formatSalaryMoney(deal.base)}
              </TableCell>
              <TableCell align="right" sx={{ ...mono, fontWeight: 600 }}>
                {formatSalaryMoney(deal.accrual)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
