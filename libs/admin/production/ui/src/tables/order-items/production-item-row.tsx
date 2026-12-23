import { formatDay, nextItemStage, productionStageLabels } from '@admin/production/model';
import { Button, TableCell, TableRow, Typography } from '@mui/material';

import { ProductionItemSteps } from '../../details/tracking/production-item-steps';

import type { ProductionItem, ProductionStage } from '@admin/production/model';
import type { ReactNode } from 'react';

interface Props {
  item: ProductionItem;
  selected: boolean;
  late: boolean;
  soon: boolean;
  busy: boolean;
  onOpen: (item: ProductionItem) => void;
  onNextStage?: (item: ProductionItem, stage: ProductionStage) => void;
  sewn?: ReactNode;
  fabric?: ReactNode;
}

const mono = { fontFamily: 'var(--admin-font-mono)', fontVariantNumeric: 'tabular-nums' };

/** One row of the items table: opens the item panel; «→ next stage» ticks the next stage. */
export function ProductionItemRow({
  item,
  selected,
  late,
  soon,
  busy,
  onOpen,
  onNextStage,
  sewn,
  fabric,
}: Props) {
  const next = onNextStage ? nextItemStage(item) : null;
  const line = [item.fabricCode, [item.mainColor, ...item.additionalColors].join(' + ')]
    .filter(Boolean)
    .join(' · ');
  return (
    <TableRow
      hover
      selected={selected}
      tabIndex={0}
      aria-label={`Відкрити позицію ${item.position}: ${item.modelName}`}
      onClick={() => onOpen(item)}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && event.target === event.currentTarget) onOpen(item);
      }}
      sx={{ cursor: 'pointer', '& td': { py: 1.25 } }}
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
        {item.shipmentUnconfirmed
          ? 'Кількість не вказана'
          : `${item.shippedQuantity} / ${item.quantity}`}
      </TableCell>
      {onNextStage && (
        <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
          {next && (
            <Button
              size="small"
              variant="outlined"
              disabled={busy}
              aria-label={`Відмітити етап «${productionStageLabels[next]}»: ${item.modelName}`}
              onClick={(event) => {
                event.stopPropagation();
                onNextStage(item, next);
              }}
            >
              → {productionStageLabels[next]}
            </Button>
          )}
        </TableCell>
      )}
    </TableRow>
  );
}
