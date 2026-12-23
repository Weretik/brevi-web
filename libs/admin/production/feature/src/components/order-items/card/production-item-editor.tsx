import { formatMeters } from '@admin/production/model';
import { ProductionItemForm } from '@admin/production/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Stack, Typography } from '@mui/material';

import { useEmbroideryPicker } from '../../../hooks/order-items/use-embroidery-picker';
import { useProductionColors } from '../../../hooks/order-items/use-production-colors';

import type {
  ProductionItem,
  ProductionItemErrors,
  ProductionItemFormValues,
} from '@admin/production/model';
import type { SavedNotice } from '@admin/references/ui';

interface Props {
  item: ProductionItem;
  values: ProductionItemFormValues;
  errors: ProductionItemErrors;
  withRate: boolean;
  message: string | null;
  notice: SavedNotice | null;
  saving: boolean;
  onChange: (values: ProductionItemFormValues) => void;
  onClose: () => void;
  onSubmit: () => void;
}

/** One position of the order: quantity, date, colours, sizes, changes and applications. */
export function ProductionItemEditor({
  item,
  values,
  errors,
  withRate,
  message,
  notice,
  saving,
  onChange,
  onClose,
  onSubmit,
}: Props) {
  const embroidery = useEmbroideryPicker();
  const colors = useProductionColors();
  const fabric = [item.fabricCode, item.fabricName].filter(Boolean).join(' · ');
  return (
    <ReferenceEditorDrawer
      titleId="production-item-title"
      title={item.modelName}
      description={fabric ? `Тканина: ${fabric}` : 'Позиція завдання'}
      formId="production-item-form"
      paperWidth={640}
      readOnly={false}
      saving={saving}
      notice={notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={onSubmit}
    >
      <Stack sx={{ gap: 2 }}>
        {message && <Alert severity="error">{message}</Alert>}
        {item.plannedFabricMeters !== null && (
          <Typography variant="body2" color="text.secondary">
            Плановий розхід тканини зараз: {formatMeters(item.plannedFabricMeters)}. Після
            збереження перерахуємо за нормою.
          </Typography>
        )}
        <ProductionItemForm
          idPrefix={`item-${item.id}`}
          values={values}
          errors={errors}
          withRate={withRate}
          disabled={saving}
          colors={colors}
          embroidery={embroidery}
          onChange={onChange}
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
