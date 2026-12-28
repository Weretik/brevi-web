import { formatMeters } from '@admin/warehouse/model';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

export interface WriteOffComparisonRow {
  key: string;
  /** «FAB-023 · Темно-сірий», with the layer when it is not the main fabric. */
  name: string;
  plan: number;
  /** Null: not written off yet, so there is nothing to compare. */
  actual: number | null;
  difference: number | null;
}

function differenceText(difference: number | null) {
  if (difference === null) return { text: 'Метри ще не внесено', color: 'text.secondary' };
  if (difference > 0)
    return { text: `Перевитрата ${formatMeters(difference)}`, color: 'error.main' };
  if (difference < 0)
    return { text: `Економія ${formatMeters(-difference)}`, color: 'success.main' };
  return { text: 'За планом', color: 'success.main' };
}

/** Each planned colour against the plan of the products of one write-off; colours are never added up. */
export function WriteOffComparisonTable({
  rows,
  label,
}: {
  rows: readonly WriteOffComparisonRow[];
  label: string;
}) {
  return (
    <TableContainer>
      <Table size="small" aria-label={label}>
        <TableHead>
          <TableRow>
            <TableCell>Тканина й колір</TableCell>
            <TableCell align="right">План на це списання</TableCell>
            <TableCell align="right">Фактичні метри</TableCell>
            <TableCell>Різниця з планом</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => {
            const state = differenceText(row.difference);
            return (
              <TableRow key={row.key}>
                <TableCell>{row.name}</TableCell>
                <TableCell align="right">{formatMeters(row.plan)}</TableCell>
                <TableCell align="right">{formatMeters(row.actual)}</TableCell>
                <TableCell sx={{ color: state.color, fontWeight: 600 }}>{state.text}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
