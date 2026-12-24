import {
  fabricLayerLabels,
  formatMeters,
  planFactState,
  unplannedFabrics,
} from '@admin/warehouse/model';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';

import type { ItemFabric } from '@admin/warehouse/model';

const toneColor = { none: undefined, ok: 'success.main', over: 'error.main' } as const;

/** Whether the fact matches the plan, per planned part; overuse is above the whole plan (PRD-D77). Other fabrics have rows of their own. */
export function ItemFabricComparisonTable({ fabric }: { fabric: ItemFabric }) {
  const returned = fabric.returned > 0;
  return (
    <TableContainer>
      <Table size="small" aria-label="Порівняння плану й факту">
        <TableHead>
          <TableRow>
            <TableCell>Тканина й колір</TableCell>
            <TableCell align="right">План</TableCell>
            <TableCell align="right">Списано</TableCell>
            {returned && <TableCell align="right">Повернено</TableCell>}
            {returned && <TableCell align="right">Використано</TableCell>}
            <TableCell>Порівняно з планом</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {fabric.plan.map((part) => {
            const state = planFactState(part);
            return (
              <TableRow key={`${part.fabricCode}|${part.colorKey}|${part.layer}`}>
                <TableCell>
                  {part.fabricCode} · {part.color}
                  {part.layer !== 'Upper' ? ` (${fabricLayerLabels[part.layer]})` : ''}
                </TableCell>
                <TableCell align="right">{formatMeters(part.planned)}</TableCell>
                <TableCell align="right">{formatMeters(part.issued)}</TableCell>
                {returned && (
                  <TableCell align="right">
                    {part.returned > 0 ? formatMeters(part.returned) : '—'}
                  </TableCell>
                )}
                {returned && <TableCell align="right">{formatMeters(part.consumed)}</TableCell>}
                <TableCell sx={{ color: toneColor[state.tone], fontWeight: 600 }}>
                  {state.text}
                </TableCell>
              </TableRow>
            );
          })}
          {unplannedFabrics(fabric).map((row) => (
            <TableRow key={`${row.fabricCode}|${row.color}|${row.layer ?? ''}`}>
              <TableCell>
                {row.fabricCode} · {row.color}
                {row.layer ? ` (${fabricLayerLabels[row.layer]})` : ''}
              </TableCell>
              <TableCell align="right">—</TableCell>
              <TableCell align="right">{formatMeters(row.issued)}</TableCell>
              {returned && (
                <TableCell align="right">
                  {row.returned > 0 ? formatMeters(row.returned) : '—'}
                </TableCell>
              )}
              {returned && (
                <TableCell align="right">{formatMeters(row.issued - row.returned)}</TableCell>
              )}
              <TableCell sx={{ color: 'text.secondary' }}>Немає в плані</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
