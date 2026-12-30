import { Box, Stack, Typography } from '@mui/material';

import { numericTextSx } from '../../model/desks/numeric-text';
import { dealCount, salesMoney } from '../../model/desks/sales-money';

import type { MonthSalesView } from '../../model/desk-views/month-sales-view';

/** The sum and count of the month, and each manager with the color of the chart (its legend). */
export function SalesTotals({ view }: { view: MonthSalesView }) {
  return (
    <Stack sx={{ gap: 2, justifyContent: 'center', minWidth: 0 }}>
      <Box>
        <Typography color="text.secondary" component="p" variant="overline">
          Чиста сума продажів
        </Typography>
        <Typography
          component="p"
          sx={{ ...numericTextSx, fontSize: 32, fontWeight: 600, lineHeight: 1.2 }}
        >
          {salesMoney(view.total)}
        </Typography>
        <Typography color="text.secondary" variant="body2">
          {dealCount(view.count)}
        </Typography>
      </Box>
      <Stack aria-label="Менеджери" component="ul" sx={{ gap: 1, m: 0, p: 0 }}>
        {view.managers.map((manager) => (
          <Stack
            component="li"
            direction="row"
            key={String(manager.id)}
            sx={{ alignItems: 'baseline', gap: 1, opacity: manager.dimmed ? 0.45 : 1 }}
          >
            <Box
              aria-hidden
              sx={{
                bgcolor: manager.color,
                borderRadius: '2px',
                flex: 'none',
                height: 10,
                width: 10,
              }}
            />
            <Typography noWrap sx={{ flex: 1, minWidth: 0 }} variant="body2">
              {manager.name}
            </Typography>
            <Box sx={{ textAlign: 'right' }}>
              <Typography sx={{ ...numericTextSx, fontWeight: 600 }} variant="body2">
                {salesMoney(manager.total)}
              </Typography>
              <Typography color="text.secondary" component="p" variant="caption">
                {dealCount(manager.count)}
              </Typography>
            </Box>
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
}
