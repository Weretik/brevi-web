import { fabricLayerLabels, formatMeters } from '@admin/warehouse/model';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

import type { FabricPlanPart } from '@admin/warehouse/model';

const short = (part: FabricPlanPart) =>
  part.reserved > 0 && part.stockAvailable < 0
    ? `На складі не вистачає ${formatMeters(-part.stockAvailable)}`
    : null;

const stockTitle = (part: FabricPlanPart) =>
  part.stockId === null ? undefined : `На складі ${formatMeters(part.stockMeters)}`;

/**
 * The plan of an item by material and colour, each layer (main fabric, lining, insulation) on its own
 * row: plan, issued, returned, used, overuse above the whole plan of the item (PRD-D77), and the stock.
 */
export function ItemFabricPlanTable({ plan }: { plan: readonly FabricPlanPart[] }) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" aria-label="План тканини">
        <TableHead>
          <TableRow>
            <TableCell>Тканина й колір</TableCell>
            <TableCell align="right">План</TableCell>
            <TableCell align="right">Видано</TableCell>
            <TableCell align="right">Повернено</TableCell>
            <TableCell align="right">Використано</TableCell>
            <TableCell align="right">Перевитрата</TableCell>
            <TableCell align="right">Ще розкроїти</TableCell>
            <TableCell align="right">Бронь</TableCell>
            <TableCell align="right">Доступно</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {plan.map((part) => {
            const problem = short(part);
            return (
              <TableRow key={`${part.fabricCode}|${part.colorKey}|${part.layer}`}>
                <TableCell>
                  {part.fabricCode} · {part.color}
                  {part.layer !== 'Upper' ? ` (${fabricLayerLabels[part.layer]})` : ''}
                </TableCell>
                <TableCell align="right">{formatMeters(part.planned)}</TableCell>
                <TableCell align="right">{formatMeters(part.issued)}</TableCell>
                <TableCell align="right">
                  {part.returned > 0 ? formatMeters(part.returned) : '—'}
                </TableCell>
                <TableCell align="right">{formatMeters(part.consumed)}</TableCell>
                <TableCell
                  align="right"
                  title={
                    part.overuse > 0
                      ? `Понад план усього замовлення ${formatMeters(part.planned)}; план розкроєних ${formatMeters(part.cutPlan)}`
                      : undefined
                  }
                  sx={{ color: part.overuse > 0 ? 'error.main' : undefined }}
                >
                  {part.overuse > 0 ? `+${formatMeters(part.overuse)}` : '—'}
                </TableCell>
                <TableCell align="right">{formatMeters(part.missing)}</TableCell>
                <TableCell align="right">{formatMeters(part.reserved)}</TableCell>
                <TableCell
                  align="right"
                  title={problem ?? stockTitle(part)}
                  sx={{ color: problem ? 'error.main' : undefined }}
                >
                  {part.stockId === null ? 'немає на складі' : formatMeters(part.stockAvailable)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
