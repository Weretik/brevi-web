import { LegalEntitySelect } from '@admin/counterparties/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { usePageRights } from '@admin/shared/ui';
import { formatWaybill } from '@admin/shipping/model';
import { Alert, Button, MenuItem, Stack, TextField } from '@mui/material';

import { useShipmentEditor } from '../../hooks/use-shipment-editor';

import type { DeliveryAddress, Shipment } from '@admin/shipping/model';

interface Props {
  customerId: string;
  /** null for «Додати ТТН». */
  shipment: Shipment | null;
  addresses: DeliveryAddress[];
  onClose: () => void;
}

/** «Відправка» (SHP-001 R-03, R-04): a Nova Poshta waybill made in the cabinet, with the address it went to. */
export function ShipmentDrawer({ customerId, shipment: opened, addresses, onClose }: Props) {
  const editor = useShipmentEditor(customerId, opened, addresses, onClose);
  const { canEdit, canDelete } = usePageRights();
  const { shipment, values, errors } = editor;
  const readOnly = !editor.editing;
  const field = (name: Exclude<keyof typeof values, 'legalEntityId'>) => ({
    value: values[name],
    disabled: readOnly,
    error: Boolean(errors[name]),
    helperText: errors[name],
    onChange: (event: { target: { value: string } }) =>
      editor.change({ [name]: event.target.value }),
  });

  return (
    <ReferenceEditorDrawer
      titleId="shipment-drawer-title"
      title={shipment ? `ТТН ${formatWaybill(shipment.waybillNumber)}` : 'Нова відправка'}
      description="ТТН створюється в кабінеті Нової пошти; тут її номер і куди пішла посилка."
      formId="shipment-form"
      paperWidth={480}
      readOnly={readOnly}
      editLabel={shipment && (!canEdit || !shipment.canEdit) ? null : undefined}
      saving={editor.saving}
      notice={editor.notice}
      readActions={
        shipment && canDelete ? (
          <Button color="error" disabled={editor.saving} onClick={() => void editor.remove()}>
            Видалити
          </Button>
        ) : undefined
      }
      onClose={onClose}
      onEdit={editor.enableEditing}
      onSubmit={editor.save}
    >
      <Stack sx={{ gap: 2 }}>
        {editor.message && <Alert severity="error">{editor.message}</Alert>}
        {shipment && !shipment.canEdit && (
          <Alert severity="info">Відправку вже отримано, змінити її не можна.</Alert>
        )}
        <LegalEntitySelect
          entities={editor.legalEntities}
          choice={values.legalEntityId}
          saved={shipment?.legalEntity}
          disabled={readOnly}
          onChange={(legalEntityId) => editor.change({ legalEntityId })}
        />
        <TextField
          label="Номер ТТН"
          {...field('waybillNumber')}
          helperText={errors.waybillNumber ?? '14 цифр, можна з пробілами.'}
          slotProps={{ htmlInput: { inputMode: 'numeric' } }}
        />
        <TextField
          label="Дата відправки"
          type="date"
          {...field('sentOn')}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: editor.today } }}
        />
        <TextField
          label="Кількість місць"
          type="number"
          {...field('seats')}
          slotProps={{ htmlInput: { min: 1, max: 99 } }}
        />
        <TextField select label="Адреса доставки" {...field('addressId')}>
          {addresses.map((address) => (
            <MenuItem key={address.id} value={address.id}>
              {address.title} — {address.recipientName}
            </MenuItem>
          ))}
        </TextField>
        {shipment && (
          <Alert severity="info" icon={false}>
            Збережена адреса: {shipment.address.title}, {shipment.address.recipientName}
          </Alert>
        )}
        <TextField
          label="Коментар"
          multiline
          minRows={2}
          {...field('comment')}
          helperText="Що відправили."
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
