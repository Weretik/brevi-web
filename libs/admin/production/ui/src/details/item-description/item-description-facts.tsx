import { formatDay, formatMoney, NOT_SET } from '@admin/production/model';
import { Box, Typography } from '@mui/material';

import type { ProductionItem, ProductionOrderPermissions } from '@admin/production/model';
import type { ReactNode } from 'react';

interface Props {
  item: ProductionItem;
  clientName: string;
  permissions: Pick<ProductionOrderPermissions, 'seesSewingRate'>;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography component="dt" variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography component="dd" variant="body2" sx={{ m: 0, fontWeight: 600 }}>
        {children}
      </Typography>
    </Box>
  );
}

/**
 * The head of the task as the print form has it: customer, model, category and season, fabric and colours,
 * quantity, due date and, for those who see it, the rate. A missing season or rate reads «Не вказано»; other empty fields are left out.
 */
export function ItemDescriptionFacts({ item, clientName, permissions }: Props) {
  const description = item.description;
  const fabric = [item.fabricCode, item.fabricName].filter(Boolean).join(' — ');
  const fabricExtra = [description?.fabricComposition, description?.fabricDensity]
    .filter(Boolean)
    .join(', ');
  const rows: [string, string | null][] = [
    ['Замовник', clientName],
    ['Модель', [item.modelCode, item.modelName].filter(Boolean).join(' · ')],
    ['Категорія', description?.category || null],
    ['Сезон', description?.season ?? NOT_SET],
    ['Тканина', [fabric, fabricExtra && `(${fabricExtra})`].filter(Boolean).join(' ') || null],
    ['Кольори', [item.mainColor, ...item.additionalColors].join(' + ')],
    ['Кількість', `${item.quantity} шт.`],
    ['Готово до', formatDay(item.dueDate)],
    [
      'Розцінка пошиття',
      permissions.seesSewingRate
        ? item.sewingRate === null
          ? NOT_SET
          : formatMoney(item.sewingRate)
        : null,
    ],
  ];
  return (
    <Box
      component="dl"
      aria-label="Завдання на виробництво"
      sx={{
        m: 0,
        display: 'grid',
        gap: 1.5,
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
      }}
    >
      {rows
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <Row key={label} label={label}>
            {value}
          </Row>
        ))}
    </Box>
  );
}
