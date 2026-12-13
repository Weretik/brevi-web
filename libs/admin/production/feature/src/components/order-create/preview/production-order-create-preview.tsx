import { addedLines, todayIso } from '@admin/production/model';
import { ProductionOrderSheet } from '@admin/production/ui';
import { Alert, Box, Button, CircularProgress, Paper, Stack, Typography } from '@mui/material';

import { ProductionOrderCreatePreviewFiles } from './production-order-create-preview-files';
import { ProductionOrderCreateFabric } from '../fabric/production-order-create-fabric';

import type { useProductionOrderCreate } from '../../../hooks/order-create/use-production-order-create';
import type { CreateOrderFormValues, ProductionOrder } from '@admin/production/model';

interface Props {
  create: ReturnType<typeof useProductionOrderCreate>;
  order: ProductionOrder;
  values: CreateOrderFormValues;
}

/**
 * «Попередній перегляд завдання»: the task as the workshop will see it, item by item as the paper form, with the
 * fabrics and the files. It sends nothing; «Відправити в цех» sends exactly this version.
 */
export function ProductionOrderCreatePreview({ create, order, values }: Props) {
  const locked = create.saving || Boolean(create.createdOrder);
  const lines = addedLines(values.lines);
  const printedAt = new Date();
  return (
    <Stack sx={{ gap: 2 }}>
      <Alert severity="info">
        Це попередній перегляд: нічого ще не відправлено. Завдання піде в цех у такому вигляді.
      </Alert>
      {create.message && <Alert severity="error">{create.message}</Alert>}
      <Box sx={{ overflowX: 'auto' }}>
        {order.items.map((item) => {
          const line = lines.find((x) => x.quoteItemId === item.id);
          return (
            <Stack key={item.id} sx={{ gap: 1, mb: 1 }}>
              <ProductionOrderSheet
                order={order}
                item={item}
                printedAt={printedAt}
                today={todayIso()}
                taskNumber="буде присвоєно"
              />
              {line && (
                <Box sx={{ maxWidth: 794, mx: 'auto', width: '100%' }}>
                  <ProductionOrderCreatePreviewFiles
                    title="Файли розмірів"
                    files={line.sizeFiles}
                  />
                  <ProductionOrderCreatePreviewFiles
                    title="Файли позиції"
                    files={line.extraFiles}
                  />
                </Box>
              )}
            </Stack>
          );
        })}
      </Box>
      <ProductionOrderCreateFabric {...create.fabric} />
      {values.extraFiles.length > 0 && (
        <Paper variant="outlined" sx={{ p: 2 }}>
          <ProductionOrderCreatePreviewFiles
            title="Інші документи завдання"
            files={values.extraFiles}
          />
        </Paper>
      )}
      <Paper
        elevation={3}
        sx={{
          position: 'sticky',
          bottom: 0,
          zIndex: 2,
          p: 1.5,
          display: 'flex',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Button variant="outlined" disabled={locked} onClick={create.backToEdit}>
          Повернутися до редагування
        </Button>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
          <Typography color="text.secondary">Позицій: {order.items.length}</Typography>
          <Button
            variant="contained"
            disabled={locked}
            startIcon={create.saving ? <CircularProgress size={16} /> : undefined}
            onClick={() => void create.submit()}
          >
            Відправити в цех
          </Button>
        </Stack>
      </Paper>
    </Stack>
  );
}
