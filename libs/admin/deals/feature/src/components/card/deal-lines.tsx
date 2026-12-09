import { formatDealMoney, formatDealQuantity } from '@admin/deals/model';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import type { DealLine } from '@admin/deals/model';

interface Props {
  lines: readonly DealLine[];
  currency: string;
  /** The deal's sum, shown under the lines. */
  total: number;
}

const number = {
  fontFamily: 'var(--admin-font-mono)',
  fontVariantNumeric: 'tabular-nums',
  whiteSpace: 'nowrap',
} as const;

/** The lines of a deal in KeepinCRM's order: назва, артикул, кількість, ціна, сума, and «Разом». */
export function DealLines({ lines, currency, total }: Props) {
  if (lines.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary">
        Товарів в угоді немає.
      </Typography>
    );
  }
  return (
    <Table size="small" aria-label="Товари угоди">
      <TableHead>
        <TableRow>
          <TableCell>Назва</TableCell>
          <TableCell>Артикул</TableCell>
          <TableCell align="right">Кількість</TableCell>
          <TableCell align="right">Ціна</TableCell>
          <TableCell align="right">Сума</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {lines.map((line) => (
          <TableRow key={line.position}>
            <TableCell>{line.title}</TableCell>
            <TableCell sx={number}>{line.sku ?? '—'}</TableCell>
            <TableCell align="right" sx={number}>
              {formatDealQuantity(line.quantity)}
            </TableCell>
            <TableCell align="right" sx={number}>
              {formatDealMoney(line.price, currency)}
            </TableCell>
            <TableCell align="right" sx={number}>
              {formatDealMoney(line.total, currency)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={4} sx={{ fontWeight: 600, color: 'text.primary' }}>
            Разом
          </TableCell>
          <TableCell align="right" sx={{ ...number, fontWeight: 600, color: 'text.primary' }}>
            {formatDealMoney(total, currency)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
