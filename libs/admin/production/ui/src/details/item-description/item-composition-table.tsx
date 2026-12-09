import { formatMeters } from '@admin/production/model';
import {
  Alert,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

import type { ItemCompositionRow } from '@admin/production/model';

interface Props {
  rows: readonly ItemCompositionRow[];
  confirmed: boolean;
}

const mono = { fontFamily: 'var(--admin-font-mono)', whiteSpace: 'nowrap' } as const;

const amount = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 2 });
const quantity = (value: number | null, unit: string) =>
  value === null ? '—' : unit === 'м' ? formatMeters(value) : `${amount.format(value)} ${unit}`;

const material = (row: ItemCompositionRow) =>
  [[row.materialCode, row.materialName].filter(Boolean).join(' · '), row.color]
    .filter(Boolean)
    .join(' — ') || '—';

/**
 * «Збережена комплектація» of the quote as the print form shows it: purpose, material and colour, norm per
 * piece and plan. An unconfirmed composition says so under the table.
 */
export function ItemCompositionTable({ rows, confirmed }: Props) {
  if (rows.length === 0)
    return (
      <Typography variant="body2" color="text.secondary">
        Комплектацію не збережено.
      </Typography>
    );
  return (
    <>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small" aria-label="Збережена комплектація">
          <TableHead>
            <TableRow>
              <TableCell>Призначення</TableCell>
              <TableCell>Матеріал / колір</TableCell>
              <TableCell align="right">Норма</TableCell>
              <TableCell align="right">План</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row, index) => (
              <TableRow key={`${row.purpose}-${index}`}>
                <TableCell>{row.purpose}</TableCell>
                <TableCell>{material(row)}</TableCell>
                <TableCell align="right" sx={mono}>
                  {quantity(row.normPerItem, row.unit)}
                </TableCell>
                <TableCell align="right" sx={mono}>
                  {quantity(row.plan, row.unit)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {!confirmed && (
        <Alert severity="warning" sx={{ mt: 1 }}>
          Склад збереженого КП не підтверджено
        </Alert>
      )}
    </>
  );
}
