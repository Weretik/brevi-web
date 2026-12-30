import { MonthStepper } from '@admin/shared/ui';
import { Chip, Stack, Typography } from '@mui/material';

import type { MonthSalesState } from '../../hooks/use-month-sales';

/** The title, the manager filter and the month switcher in one row. */
export function SalesControls({ sales }: { sales: MonthSalesState }) {
  const { filter, setFilter, view } = sales;
  const chip = (label: string, value: MonthSalesState['filter']) => (
    <Chip
      aria-pressed={filter === value}
      color={filter === value ? 'secondary' : 'default'}
      key={String(value)}
      label={label}
      onClick={() => setFilter(value)}
      variant={filter === value ? 'filled' : 'outlined'}
    />
  );
  return (
    <Stack direction="row" sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
      <Typography component="h2" id="month-sales-title" variant="h6">
        Продажі за місяць
      </Typography>
      <Stack
        aria-label="Менеджер"
        direction="row"
        role="group"
        sx={{
          flex: 1,
          flexWrap: 'wrap',
          gap: 0.75,
          // On a phone the managers take their own row under the title.
          '@container (max-width: 559px)': { flexBasis: '100%' },
        }}
      >
        {view && chip('Усі', 'all')}
        {view?.managers.map((manager) => chip(manager.name, manager.id))}
      </Stack>
      <MonthStepper month={sales.month} onMonth={sales.setMonth} />
    </Stack>
  );
}
