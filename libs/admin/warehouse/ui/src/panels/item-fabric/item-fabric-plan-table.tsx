import { fabricLayerLabels, formatMeters } from '@admin/warehouse/model';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

import type { FabricPlanPart } from '@admin/warehouse/model';

const reservedText = (part: FabricPlanPart, used: boolean) => {
  if (part.reserved > 0) return formatMeters(part.reserved);
  return part.covered > 0 || used ? 'бронь знято' : '—';
};

interface Props {
  plan: readonly FabricPlanPart[];
  /** Usage of the item is recorded: no part is booked any more, written off itself or not (WH-D71). */
  used?: boolean;
}

/**
 * The plan of an item by material and colour, each layer (main fabric, lining, insulation) on its own
 * row: the metres by the norm, what is still booked, and what the stock has for it.
 */
export function ItemFabricPlanTable({ plan, used = false }: Props) {
  return (
    <TableContainer>
      <Table size="small" aria-label="План тканини">
        <TableHead>
          <TableRow>
            <TableCell>Тканина й колір</TableCell>
            <TableCell align="right">За планом</TableCell>
            <TableCell align="right">Заброньовано</TableCell>
            <TableCell align="right">На складі</TableCell>
            <TableCell align="right" title="Залишок складу мінус бронь усіх відкритих завдань">
              Вільно після броні
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {plan.map((part) => (
            <TableRow key={`${part.fabricCode}|${part.colorKey}|${part.layer}`}>
              <TableCell>
                {part.fabricCode} · {part.color}
                {part.layer !== 'Upper' ? ` (${fabricLayerLabels[part.layer]})` : ''}
              </TableCell>
              <TableCell align="right">{formatMeters(part.planned)}</TableCell>
              <TableCell align="right">{reservedText(part, used)}</TableCell>
              <TableCell align="right">
                {part.stockId === null ? 'немає' : formatMeters(part.stockMeters)}
              </TableCell>
              <TableCell
                align="right"
                sx={{
                  color: part.reserved > 0 && part.stockAvailable < 0 ? 'error.main' : undefined,
                }}
              >
                {part.stockAvailable < 0
                  ? `не вистачає ${formatMeters(-part.stockAvailable)}`
                  : formatMeters(part.stockAvailable)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
