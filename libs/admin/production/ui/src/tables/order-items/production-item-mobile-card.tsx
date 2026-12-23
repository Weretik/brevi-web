import { formatDay, itemShippedText } from '@admin/production/model';
import { Box, Paper, Typography } from '@mui/material';

import { ProductionNextStageButton } from '../../components/order-items/production-next-stage-button';
import { ProductionItemSteps } from '../../details/tracking/production-item-steps';

import type { ProductionItemRowProps } from './production-item-row';
import type { ReactNode } from 'react';

function Figure({
  label,
  color,
  children,
}: {
  label: string;
  color?: string;
  children: ReactNode;
}) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="caption" color="text.secondary" component="div">
        {label}
      </Typography>
      <Box
        sx={{
          color,
          typography: 'body2',
          fontFamily: 'var(--admin-font-mono)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}

/** A row of the items table on a narrow screen: the same figures under each other instead of a sideways scroll. */
export function ProductionItemMobileCard({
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
  return (
    <Paper
      variant="outlined"
      role="listitem"
      sx={{
        p: 1.5,
        borderColor: selected ? 'primary.main' : 'divider',
        boxShadow: (theme) =>
          selected ? `inset 4px 0 0 ${theme.palette.primary.main}` : undefined,
      }}
    >
      <Box
        component="button"
        type="button"
        aria-label={`Відкрити позицію ${item.position}: ${item.modelName}`}
        aria-current={selected ? 'true' : undefined}
        onClick={() => onOpen(item)}
        sx={{
          display: 'grid',
          gap: 1,
          width: '100%',
          p: 0,
          border: 0,
          bgcolor: 'transparent',
          color: 'inherit',
          font: 'inherit',
          textAlign: 'left',
          cursor: 'pointer',
        }}
      >
        <Typography variant="body2" component="span" sx={{ fontWeight: 600 }}>
          {item.position}. {item.modelName}
        </Typography>
        <ProductionItemSteps item={item} />
        <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
          <Figure label="Кількість">{item.quantity} шт.</Figure>
          <Figure label="Готово до" color={late ? 'error.main' : soon ? 'warning.main' : undefined}>
            {formatDay(item.dueDate)}
          </Figure>
          {sewn !== undefined && <Figure label="Пошито">{sewn}</Figure>}
          {fabric !== undefined && <Figure label="Тканина план/факт">{fabric}</Figure>}
          <Figure label="Відвантажено">{itemShippedText(item)}</Figure>
        </Box>
      </Box>
      {onSelectStage && (
        <Box sx={{ mt: 1 }}>
          <ProductionNextStageButton
            item={item}
            busy={busy}
            onSelect={(stage) => onSelectStage(item, stage)}
          />
        </Box>
      )}
    </Paper>
  );
}
