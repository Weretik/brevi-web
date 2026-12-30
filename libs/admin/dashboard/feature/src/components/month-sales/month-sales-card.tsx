import { Alert, Box, Button, Card, Skeleton, Stack, Typography } from '@mui/material';

import { SalesChart } from './sales-chart';
import { SalesControls } from './sales-controls';
import { SalesTable } from './sales-table';
import { SalesTotals } from './sales-totals';
import { useMonthSales } from '../../hooks/use-month-sales';
import { dealCount } from '../../model/desks/sales-money';

interface MonthSalesCardProps {
  /** yyyy-mm-dd of today; its month is chosen first. */
  today: string;
}

/**
 * «Продажі за місяць» (DEAL-004): the year by months, the sum and count of the chosen month with each
 * manager, and its deals. Needs the page `deals`; every manager sees everyone's sales.
 */
export function MonthSalesCard({ today }: MonthSalesCardProps) {
  const sales = useMonthSales(today.slice(0, 7));
  const { view } = sales;
  return (
    <Card
      aria-busy={sales.loading}
      aria-labelledby="month-sales-title"
      component="section"
      sx={{ containerType: 'inline-size', minWidth: 0, p: 2 }}
    >
      <SalesControls sales={sales} />
      {sales.error && (
        <Alert
          action={<Button onClick={sales.reload}>Повторити</Button>}
          severity="error"
          sx={{ mt: 2 }}
        >
          {sales.error}
        </Alert>
      )}
      {!view && !sales.error && <Skeleton height={220} sx={{ mt: 2 }} variant="rounded" />}
      {view && !sales.error && (
        <Stack
          sx={{
            gap: 2,
            mt: 2,
            opacity: sales.loading ? 0.6 : 1,
            transition: (theme) => theme.transitions.create('opacity'),
          }}
        >
          <Box
            sx={{
              display: 'grid',
              gap: 3,
              gridTemplateColumns: 'minmax(0, 1fr)',
              '@container (min-width: 820px)': { gridTemplateColumns: 'minmax(0, 1fr) 280px' },
            }}
          >
            <SalesChart
              bars={view.bars}
              month={sales.month}
              scale={view.scale}
              onMonth={sales.setMonth}
            />
            <SalesTotals view={view} />
          </Box>
          <SalesTable sales={view.sales} />
          {sales.withoutPrepayment > 0 && (
            <Typography color="text.secondary" variant="caption">
              Не враховано без «Дати передоплати»: {dealCount(sales.withoutPrepayment)}.
            </Typography>
          )}
        </Stack>
      )}
    </Card>
  );
}
