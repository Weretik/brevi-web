import AddIcon from '@mui/icons-material/Add';
import { Alert, Box, Button, Paper, Stack, Typography } from '@mui/material';
import { useState } from 'react';

import { ProductionOrderCreateBar } from './production-order-create-bar';
import { ProductionOrderCreateHeader } from './production-order-create-header';
import { ProductionOrderCreateUploads } from './production-order-create-uploads';
import { ProductionOrderCreateFabric } from '../fabric/production-order-create-fabric';
import { ProductionOrderCreateAddDialog } from '../line/production-order-create-add-dialog';
import { ProductionOrderCreateFiles } from '../line/production-order-create-files';
import { ProductionOrderCreateLine } from '../line/production-order-create-line';
import { ProductionOrderCreatePreview } from '../preview/production-order-create-preview';

import type { useProductionOrderCreate } from '../../../hooks/order-create/use-production-order-create';
import type { CreateOrderFormValues, ProductionQuoteDraft } from '@admin/production/model';

interface Props {
  create: ReturnType<typeof useProductionOrderCreate>;
  draft: ProductionQuoteDraft;
  values: CreateOrderFormValues;
}

/**
 * The create form: header, the items added with «Додати товар», the fabric of the task, other documents and the
 * bar with «Попередній перегляд». The preview is the next step; nothing is sent before it.
 */
export function ProductionOrderCreateForm({ create, draft, values }: Props) {
  const [adding, setAdding] = useState(false);
  const { errors } = create;
  const locked = create.saving || Boolean(create.createdOrder);
  const left = draft.items.filter(
    (item) => !create.added.some((x) => x.quoteItemId === item.quoteItemId),
  );

  if (create.stage === 'preview' && create.preview)
    return (
      <Stack sx={{ gap: 2 }}>
        {create.createdOrder && (
          <ProductionOrderCreateUploads
            orderNumber={create.createdOrder.number}
            uploads={create.uploads}
            running={create.saving}
            onRetry={() => void create.retryUploads()}
            onOpen={create.openCreated}
          />
        )}
        <ProductionOrderCreatePreview create={create} order={create.preview} values={values} />
      </Stack>
    );

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        create.review();
      }}
    >
      <Stack sx={{ gap: 2 }}>
        {create.message && <Alert severity="error">{create.message}</Alert>}
        <ProductionOrderCreateHeader
          values={values}
          errors={errors.header}
          disabled={locked}
          onChange={create.change}
        />
        {draft.items.length === 0 && (
          <Alert severity="warning">У КП немає пошиву, тож передавати в цех нічого.</Alert>
        )}
        {create.added.length === 0 && draft.items.length > 0 && (
          <Paper variant="outlined" sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary">
              У завданні ще немає товарів. Додайте позицію з КП і заповніть її: тканину, колір,
              кількість, розміри й нанесення.
            </Typography>
          </Paper>
        )}
        {errors.form && <Alert severity="error">{errors.form}</Alert>}
        {create.added.map((line) => {
          const item = draft.items.find((x) => x.quoteItemId === line.quoteItemId);
          return (
            item && (
              <ProductionOrderCreateLine
                key={item.quoteItemId}
                item={item}
                line={line}
                errors={errors.lines[item.quoteItemId]}
                disabled={locked}
                seesSewingRate={draft.seesSewingRate}
                onChange={(next) => create.changeLine(item.quoteItemId, next)}
                onRemove={() => create.removeItem(item.quoteItemId)}
              />
            )
          );
        })}
        {draft.items.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<AddIcon />}
            disabled={locked || left.length === 0}
            sx={{ alignSelf: 'flex-start' }}
            onClick={() => setAdding(true)}
          >
            Додати товар
          </Button>
        )}
        <ProductionOrderCreateFabric {...create.fabric} />
        <Paper variant="outlined" sx={{ p: 2 }}>
          <ProductionOrderCreateFiles
            label="Додати інші документи завдання"
            files={values.extraFiles}
            disabled={locked}
            onChange={(extraFiles) => create.change({ ...values, extraFiles })}
          />
        </Paper>
        <ProductionOrderCreateBar
          filled={create.progress.filled}
          total={create.progress.total}
          saving={create.saving}
          noItems={create.added.length === 0}
        />
      </Stack>
      <ProductionOrderCreateAddDialog
        open={adding}
        items={left}
        onPick={create.addItem}
        onClose={() => setAdding(false)}
      />
    </Box>
  );
}
