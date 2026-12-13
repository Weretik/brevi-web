import { formatMeters } from '@admin/production/model';
import { Table, TableBody, TableCell, TableHead, TableRow, Typography } from '@mui/material';

import type { FabricAvailabilityRow } from '@admin/production/model';

interface Props {
  rows: readonly FabricAvailabilityRow[];
}

const meters = (value: number | null) => (value === null ? '—' : formatMeters(value));

/** One row per fabric and colour: the need, the stock, what open tasks hold, what is free and what to order. */
export function ProductionOrderCreateFabricTable({ rows }: Props) {
  return (
    <Table size="small" aria-label="Тканина на завдання">
      <TableHead>
        <TableRow>
          <TableCell>Тканина</TableCell>
          <TableCell>Колір</TableCell>
          <TableCell align="right">Потрібно на замовлення</TableCell>
          <TableCell align="right">В наявності</TableCell>
          <TableCell align="right">Заброньовано (під інші замовлення)</TableCell>
          <TableCell align="right">Вільно</TableCell>
          <TableCell align="right">Треба замовити</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {rows.map((row) => (
          <TableRow key={row.key}>
            <TableCell>
              {row.fabricName}
              {row.purpose !== 'Верх' && (
                <Typography variant="caption" color="text.secondary" component="div">
                  {row.purpose}
                </Typography>
              )}
            </TableCell>
            <TableCell>{row.color || 'будь-який'}</TableCell>
            <TableCell align="right">{formatMeters(row.meters)}</TableCell>
            <TableCell align="right">{meters(row.stock)}</TableCell>
            <TableCell align="right">{meters(row.reserved)}</TableCell>
            <TableCell align="right">{meters(row.free)}</TableCell>
            <TableCell
              align="right"
              sx={{ fontWeight: 600, color: row.toOrder ? 'error.main' : undefined }}
            >
              {meters(row.toOrder)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
