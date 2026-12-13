import { Alert, LinearProgress, Paper, Stack, Typography } from '@mui/material';

import { ProductionOrderCreateFabricTable } from './production-order-create-fabric-table';

import type { FabricAvailabilityRow } from '@admin/production/model';

interface Props {
  rows: readonly FabricAvailabilityRow[];
  loading: boolean;
  /** The stock could not be read: the need is still shown. */
  failed: boolean;
}

/**
 * «Тканина на завдання»: counted by the norms of the models from the colours, sizes and quantities of the added
 * items; the same fabric in the same colour of several items is one row. Recounted by itself on every change.
 */
export function ProductionOrderCreateFabric({ rows, loading, failed }: Props) {
  if (rows.length === 0) return null;
  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack sx={{ gap: 1 }}>
        <Typography variant="subtitle2">Тканина на завдання</Typography>
        {loading && <LinearProgress aria-label="Рахуємо залишки" />}
        {failed && (
          <Alert severity="warning">
            Залишки тканини не вдалося прочитати: показано лише потребу.
          </Alert>
        )}
        <ProductionOrderCreateFabricTable rows={rows} />
      </Stack>
    </Paper>
  );
}
