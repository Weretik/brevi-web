import { Alert, Box, Paper, Stack } from '@mui/material';

import { ProductionOrderCreateBar } from './production-order-create-bar';
import { ProductionOrderCreateBulk } from './production-order-create-bulk';
import { ProductionOrderCreateHeader } from './production-order-create-header';
import { ProductionOrderCreateUploads } from './production-order-create-uploads';
import { useProductionColors } from '../../../hooks/order-items/use-production-colors';
import { ProductionOrderCreateFiles } from '../line/production-order-create-files';
import { ProductionOrderCreateLine } from '../line/production-order-create-line';

import type { useProductionOrderCreate } from '../../../hooks/order-editor/use-production-order-create';
import type { CreateOrderFormValues, ProductionQuoteDraft } from '@admin/production/model';

interface Props {
  create: ReturnType<typeof useProductionOrderCreate>;
  draft: ProductionQuoteDraft;
  values: CreateOrderFormValues;
}

/** The create form: header, «Для всіх позицій», a card per КП item, other documents, the sticky bar. */
export function ProductionOrderCreateForm({ create, draft, values }: Props) {
  const colors = useProductionColors();
  const { errors } = create;
  const locked = create.saving || Boolean(create.createdOrder);
  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void create.submit();
      }}
    >
      <Stack sx={{ gap: 2 }}>
        {create.message && <Alert severity="error">{create.message}</Alert>}
        {errors.form && <Alert severity="error">{errors.form}</Alert>}
        <ProductionOrderCreateHeader
          values={values}
          errors={errors.header}
          disabled={locked}
          onChange={create.change}
        />
        {create.createdOrder && (
          <ProductionOrderCreateUploads
            orderNumber={create.createdOrder.number}
            uploads={create.uploads}
            running={create.saving}
            onRetry={() => void create.retryUploads()}
            onOpen={create.openCreated}
          />
        )}
        {draft.items.length > 0 && (
          <ProductionOrderCreateBulk
            bulk={values.bulk}
            colors={colors}
            disabled={locked}
            onChange={(bulk) => create.change({ ...values, bulk })}
            onApply={create.applyToAll}
          />
        )}
        {draft.items.length === 0 && (
          <Alert severity="warning">У КП немає пошиву, тож передавати в цех нічого.</Alert>
        )}
        {draft.items.map((item) => {
          const line = values.lines.find((x) => x.quoteItemId === item.quoteItemId);
          return (
            line && (
              <ProductionOrderCreateLine
                key={item.quoteItemId}
                item={item}
                line={line}
                errors={errors.lines[item.quoteItemId]}
                disabled={locked}
                onChange={(next) => create.changeLine(item.quoteItemId, next)}
              />
            )
          );
        })}
        <Paper variant="outlined" sx={{ p: 2 }}>
          <ProductionOrderCreateFiles
            label="Додати інші документи"
            files={values.extraFiles}
            disabled={locked}
            onChange={(extraFiles) => create.change({ ...values, extraFiles })}
          />
        </Paper>
        <ProductionOrderCreateBar
          filled={create.progress.filled}
          total={create.progress.total}
          saving={create.saving}
          created={Boolean(create.createdOrder)}
          noItems={draft.items.length === 0}
        />
      </Stack>
    </Box>
  );
}
