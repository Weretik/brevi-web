import {
  Box,
  Link,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import { numericTextSx } from '../../model/desks/numeric-text';
import { salesMoney } from '../../model/desks/sales-money';

import type { MonthSale } from '@admin/deals/model';

const headerCellSx = {
  bgcolor: 'background.paper',
  color: 'text.secondary',
  fontSize: 11,
  fontWeight: 700,
  letterSpacing: '0.06em',
  textTransform: 'uppercase',
  whiteSpace: 'nowrap',
} as const;

const day = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

/** The deals of the month under the filter; the title opens the deal on «Угоди». */
export function SalesTable({ sales }: { sales: readonly MonthSale[] }) {
  if (sales.length === 0)
    return (
      <Typography color="text.secondary" variant="body2">
        Продажів за цей місяць немає.
      </Typography>
    );
  return (
    <Box sx={{ maxHeight: 360, mx: -2, overflow: 'auto' }}>
      <Table aria-label="Угоди місяця" size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell sx={{ ...headerCellSx, pl: 2 }}>Дата</TableCell>
            <TableCell sx={headerCellSx}>Угода</TableCell>
            <TableCell sx={headerCellSx}>Клієнт</TableCell>
            <TableCell sx={headerCellSx}>Менеджер</TableCell>
            <TableCell sx={headerCellSx}>Етап</TableCell>
            <TableCell align="right" sx={{ ...headerCellSx, pr: 2 }}>
              Чиста сума
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sales.map((sale) => (
            <TableRow hover key={sale.dealId}>
              <TableCell sx={{ ...numericTextSx, pl: 2 }}>{day(sale.openedOn)}</TableCell>
              <TableCell sx={{ fontWeight: 600, minWidth: 180 }}>
                <Link
                  component={RouterLink}
                  sx={{ color: 'primary.dark' }}
                  to={`/crm/deals?deal=${sale.dealId}`}
                  underline="hover"
                >
                  {sale.title}
                </Link>
              </TableCell>
              <TableCell sx={{ minWidth: 140 }}>{sale.customerName ?? '—'}</TableCell>
              <TableCell sx={{ whiteSpace: 'nowrap' }}>{sale.managerName ?? '—'}</TableCell>
              <TableCell>{sale.stageName ?? '—'}</TableCell>
              <TableCell align="right" sx={{ ...numericTextSx, pr: 2, whiteSpace: 'nowrap' }}>
                {salesMoney(sale.amount)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}
