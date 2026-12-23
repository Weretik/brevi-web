import { formatDay, itemShippedText } from '@admin/production/model';
import { TableCell, TableRow, Typography } from '@mui/material';

import { ProductionNextStageButton } from '../../components/order-items/production-next-stage-button';
import { ProductionItemSteps } from '../../details/tracking/production-item-steps';

import type { ProductionItem, ProductionStage } from '@admin/production/model';
import type { ReactNode } from 'react';

export interface ProductionItemRowProps {
  item: ProductionItem;
  selected: boolean;
  late: boolean;
  soon: boolean;
  busy: boolean;
  onOpen: (item: ProductionItem) => void;
  onSelectStage?: (item: ProductionItem, stage: ProductionStage) => void;
  sewn?: ReactNode;
  fabric?: ReactNode;
}

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/** One row of the items table: a click shows the item under the table, the last button moves its stage. */
export function ProductionItemRow({
  item,
  selected,
  late,
  soon,
  busy,
  onOpen,
  onSelectStage,
  sewn,
  fabric,
}: ProductionItemRowProps) {
  const line = [item.fabricCode, [item.mainColor, ...item.additionalColors].join(' + ')]
    .filter(Boolean)
    .join(' · ');
  return (
    <TableRow
      hover
      selected={selected}
      tabIndex={0}
      aria-label={`Відкрити позицію ${item.position}: ${item.modelName}`}
      aria-current={selected ? 'true' : undefined}
      onClick={() => onOpen(item)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && event.target === event.currentTarget) onOpen(item);
      }}
      sx={{
        cursor: 'pointer',
        '& td': { py: 1.25 },
        '& td:first-of-type': {
          boxShadow: (theme) =>
            selected ? `inset 4px 0 0 ${theme.palette.primary.main}` : undefined,
        },
      }}
    >
      <TableCell sx={{ minWidth: 220 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>
          {item.position}. {item.modelName}
        </Typography>
        {line && (
          <Typography variant="caption" color="text.secondary">
            {line}
          </Typography>
        )}
      </TableCell>
      <TableCell align="right" sx={mono}>
        {item.quantity}
      </TableCell>
      <TableCell
        sx={{
          ...mono,
          whiteSpace: 'nowrap',
          color: late ? 'error.main' : soon ? 'warning.main' : undefined,
          fontWeight: late || soon ? 600 : undefined,
        }}
      >
        {formatDay(item.dueDate)}
      </TableCell>
      <TableCell>
        <ProductionItemSteps item={item} />
      </TableCell>
      {sewn !== undefined && (
        <TableCell align="right" sx={{ ...mono, whiteSpace: 'nowrap' }}>
          {sewn}
        </TableCell>
      )}
      {fabric !== undefined && (
        <TableCell align="right" sx={{ ...mono, whiteSpace: 'nowrap' }}>
          {fabric}
        </TableCell>
      )}
      <TableCell align="right" sx={{ ...mono, whiteSpace: 'nowrap' }}>
        {itemShippedText(item)}
      </TableCell>
      {onSelectStage && (
        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
          <ProductionNextStageButton
            item={item}
            busy={busy}
            onSelect={(stage) => onSelectStage(item, stage)}
          />
        </TableCell>
      )}
    </TableRow>
  );
}
