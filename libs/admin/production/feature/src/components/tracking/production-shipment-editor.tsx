import { ProductionShipmentForm } from '@admin/production/ui';
import { ReferenceEditorDrawer, ReferenceFormSection } from '@admin/references/ui';
import { Alert, Stack } from '@mui/material';

import type {
  ProductionItem,
  ProductionShipmentErrors,
  ProductionShipmentFormValues,
} from '@admin/production/model';
import type { SavedNotice } from '@admin/references/ui';

interface Props {
  item: ProductionItem;
  values: ProductionShipmentFormValues;
  /** «Вказати кількість» of an old unconfirmed shipment instead of a new one. */
  confirm?: boolean;
  errors: ProductionShipmentErrors;
  message: string | null;
  notice: SavedNotice | null;
  saving: boolean;
  onChange: (values: ProductionShipmentFormValues) => void;
  onClose: () => void;
  onSubmit: () => void;
}

/** «Відвантажити» or «Вказати кількість»: how much of the item went to the client and when. */
export function ProductionShipmentEditor({
  item,
  values,
  confirm = false,
  errors,
  message,
  notice,
  saving,
  onChange,
  onClose,
  onSubmit,
}: Props) {
  return (
    <ReferenceEditorDrawer
      titleId="production-shipment-title"
      title={confirm ? 'Вказати кількість' : 'Відвантажити'}
      description={`${item.position}. ${item.modelName}`}
      formId="production-shipment-form"
      paperWidth={480}
      readOnly={false}
      saving={saving}
      saveDisabled={item.quantity - item.shippedQuantity <= 0}
      notice={notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={onSubmit}
    >
      <Stack sx={{ gap: 2 }}>
        {message && <Alert severity="error">{message}</Alert>}
        {confirm && (
          <Alert severity="info">
            Стадія «Фактично відвантажено» перенесена без кількості. Вкажіть, скільки вже
            відвантажено: запис оновиться, тканина повторно не списується.
          </Alert>
        )}
        <ReferenceFormSection title="Відвантаження">
          <ProductionShipmentForm
            values={values}
            errors={errors}
            remaining={item.quantity - item.shippedQuantity}
            disabled={saving}
            onChange={onChange}
          />
        </ReferenceFormSection>
      </Stack>
    </ReferenceEditorDrawer>
  );
}
