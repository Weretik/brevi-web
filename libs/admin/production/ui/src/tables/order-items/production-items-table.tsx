import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';

import { ProductionItemRow } from './production-item-row';

import type {
  ProductionItem,
  ProductionOrderOverview,
  ProductionStage,
} from '@admin/production/model';
import type { ReactNode } from 'react';

interface Props {
  items: readonly ProductionItem[];
  overview: ProductionOrderOverview;
  /** The item open in the side panel. */
  selectedId: number | null;
  busy: boolean;
  onOpen: (item: ProductionItem) => void;
  /** Absent: the person may not tick stages, or the order is not «Нове». */
  onNextStage?: (item: ProductionItem, stage: ProductionStage) => void;
  /** Content of the «Пошито» column; the column is left out without it. */
  renderSewn?: (item: ProductionItem) => ReactNode;
  /** Content of the «Тканина план/факт» column; the column is left out without it. */
  renderFabric?: (item: ProductionItem) => ReactNode;
}

/**
 * «Позиції» of an order: one row per item with its stage bar, due date (red when late, amber when due
 * soon), sewn pieces, fabric plan/fact and shipped pieces. A row opens the item side panel.
 */
export function ProductionItemsTable({
  items,
  overview,
  selectedId,
  busy,
  onOpen,
  onNextStage,
  renderSewn,
  renderFabric,
}: Props) {
  const late = new Set(overview.overdue.map((x) => x.item.id));
  const soon = new Set(overview.soon.map((x) => x.item.id));
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small" aria-label="Позиції завдання">
        <TableHead>
          <TableRow>
            <TableCell>Позиція</TableCell>
            <TableCell align="right">Шт.</TableCell>
            <TableCell>Готово до</TableCell>
            <TableCell sx={{ minWidth: 180 }}>Етап</TableCell>
            {renderSewn && <TableCell align="right">Пошито</TableCell>}
            {renderFabric && <TableCell align="right">Тканина план/факт</TableCell>}
            <TableCell align="right">Відвантажено</TableCell>
            {onNextStage && <TableCell aria-label="Наступний етап" />}
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((item) => (
            <ProductionItemRow
              key={item.id}
              item={item}
              selected={item.id === selectedId}
              late={late.has(item.id)}
              soon={soon.has(item.id)}
              busy={busy}
              onOpen={onOpen}
              onNextStage={onNextStage}
              sewn={renderSewn?.(item)}
              fabric={renderFabric?.(item)}
            />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
