import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  useMediaQuery,
  useTheme,
} from '@mui/material';

import { ProductionItemMobileCard } from './production-item-mobile-card';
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
  /** The item shown under the table. */
  selectedId: number | null;
  busy: boolean;
  onOpen: (item: ProductionItem) => void;
  /** Absent: the person may not tick stages, or the order is not «Нове». */
  onSelectStage?: (item: ProductionItem, stage: ProductionStage) => void;
  /** Content of the «Пошито» column; the column is left out without it. */
  renderSewn?: (item: ProductionItem) => ReactNode;
  /** Content of the «Тканина план/факт» column; the column is left out without it. */
  renderFabric?: (item: ProductionItem) => ReactNode;
}

/**
 * «Позиції» of an order: one row per item with its stage bar, due date (red when late, amber when due
 * soon), sewn pieces, fabric plan/fact and shipped pieces. A row shows its item under the table. On a phone or a tablet the
 * rows are cards with the same figures.
 */
export function ProductionItemsTable({
  items,
  overview,
  selectedId,
  busy,
  onOpen,
  onSelectStage,
  renderSewn,
  renderFabric,
}: Props) {
  const late = new Set(overview.overdue.map((x) => x.item.id));
  const soon = new Set(overview.soon.map((x) => x.item.id));
  // Below this width the columns do not fit, and the stage button would hide behind a sideways scroll.
  const narrow = useMediaQuery(useTheme().breakpoints.down(1000));
  const rowProps = (item: ProductionItem) => ({
    item,
    selected: item.id === selectedId,
    late: late.has(item.id),
    soon: soon.has(item.id),
    busy,
    onOpen,
    onSelectStage,
    sewn: renderSewn?.(item),
    fabric: renderFabric?.(item),
  });
  if (narrow)
    return (
      <Box
        role="list"
        aria-label="Позиції завдання"
        sx={{
          display: 'grid',
          gap: 1,
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
        }}
      >
        {items.map((item) => (
          <ProductionItemMobileCard key={item.id} {...rowProps(item)} />
        ))}
      </Box>
    );
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table
        size="small"
        aria-label="Позиції завдання"
        // Narrower cells keep the stage button in sight on a laptop.
        sx={{ '& th, & td': { px: { sm: 1, xl: 2 } } }}
      >
        <TableHead>
          <TableRow>
            <TableCell>Позиція</TableCell>
            <TableCell align="right">Шт.</TableCell>
            <TableCell>Готово до</TableCell>
            <TableCell sx={{ minWidth: 180 }}>Етап</TableCell>
            {renderSewn && <TableCell align="right">Пошито</TableCell>}
            {renderFabric && <TableCell align="right">Тканина план/факт</TableCell>}
            <TableCell align="right">Відвантажено</TableCell>
            {onSelectStage && <TableCell aria-label="Наступний етап" />}
          </TableRow>
        </TableHead>
        <TableBody>
          {items.map((item) => (
            <ProductionItemRow key={item.id} {...rowProps(item)} />
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
