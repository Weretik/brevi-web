import { formatSalaryDay, formatSalaryMoney, leftOutReasons } from '@admin/manager-payroll/model';
import {
  Box,
  Button,
  Card,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { useState } from 'react';

import { DealLink } from './deal-link';

import type { LeftOutDeal } from '@admin/manager-payroll/model';

const mono = {
  fontFamily: 'var(--admin-font-mono)',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
} as const;

/** «Не враховано» (R-08): the deals of the month in nobody's salary with the reason; folded at first. */
export function LeftOutDeals({ deals }: { deals: readonly LeftOutDeal[] }) {
  const [open, setOpen] = useState(false);
  if (deals.length === 0) return null;
  return (
    <Card aria-labelledby="left-out-title" component="section" sx={{ p: 2 }} variant="outlined">
      <Stack direction="row" sx={{ alignItems: 'center', gap: 2, justifyContent: 'space-between' }}>
        <Typography component="h2" id="left-out-title" variant="h6">
          Не враховано ({deals.length})
        </Typography>
        <Button aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Згорнути' : 'Показати'}
        </Button>
      </Stack>
      {open && (
        <Box sx={{ maxHeight: 420, mt: 1, mx: -2, overflow: 'auto' }}>
          <Table aria-labelledby="left-out-title" size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Дата</TableCell>
                <TableCell>Угода</TableCell>
                <TableCell>Клієнт</TableCell>
                <TableCell>Менеджер</TableCell>
                <TableCell align="right">База</TableCell>
                <TableCell>Причина</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {deals.map((deal) => (
                <TableRow hover key={deal.dealId}>
                  <TableCell sx={mono}>{formatSalaryDay(deal.openedOn)}</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>
                    <DealLink dealId={deal.dealId} title={deal.title} />
                  </TableCell>
                  <TableCell>{deal.customerName ?? '—'}</TableCell>
                  <TableCell>{deal.managerName ?? '—'}</TableCell>
                  <TableCell align="right" sx={mono}>
                    {formatSalaryMoney(deal.base)}
                  </TableCell>
                  <TableCell>{leftOutReasons[deal.reason]}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Card>
  );
}
