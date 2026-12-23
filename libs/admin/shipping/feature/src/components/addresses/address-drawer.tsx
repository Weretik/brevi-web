import { ReferenceEditorDrawer } from '@admin/references/ui';
import { usePageRights } from '@admin/shared/ui';
import { deliveryKindLabels, pointLabel } from '@admin/shipping/model';
import { Alert, Button, MenuItem, Stack, TextField } from '@mui/material';

import { useAddressEditor } from '../../hooks/use-address-editor';

import type { DeliveryAddress, DeliveryKind } from '@admin/shipping/model';

interface Props {
  customerId: string;
  /** null for «Додати адресу». */
  address: DeliveryAddress | null;
  onClose: () => void;
}

const kinds = Object.keys(deliveryKindLabels) as DeliveryKind[];

/** «Адреса доставки» of a client (SHP-001 R-01, R-02): a Nova Poshta branch, parcel locker or courier address. */
export function AddressDrawer({ customerId, address: opened, onClose }: Props) {
  const editor = useAddressEditor(customerId, opened, onClose);
  const { canEdit, canDelete } = usePageRights();
  const { address, values, errors } = editor;
  const readOnly = !editor.editing;
  const field = (name: keyof typeof values) => ({
    value: values[name],
    disabled: readOnly,
    error: Boolean(errors[name]),
    helperText: errors[name],
    onChange: (event: { target: { value: string } }) =>
      editor.change({ [name]: event.target.value }),
  });

  return (
    <ReferenceEditorDrawer
      titleId="delivery-address-drawer-title"
      title={address ? address.title : 'Нова адреса доставки'}
      description="Куди надсилати посилки клієнту Новою поштою. Відправки зберігають свою копію адреси."
      formId="delivery-address-form"
      paperWidth={480}
      readOnly={readOnly}
      saving={editor.saving}
      notice={editor.notice}
      readActions={
        address ? (
          <>
            {canEdit && !address.isDefault && (
              <Button disabled={editor.saving} onClick={() => void editor.makeDefault()}>
                Зробити основною
              </Button>
            )}
            {canDelete && (
              <Button color="error" disabled={editor.saving} onClick={() => void editor.remove()}>
                Видалити
              </Button>
            )}
          </>
        ) : undefined
      }
      onClose={onClose}
      onEdit={editor.enableEditing}
      onSubmit={editor.save}
    >
      <Stack sx={{ gap: 2 }}>
        {editor.message && <Alert severity="error">{editor.message}</Alert>}
        <TextField select label="Спосіб доставки" {...field('kind')}>
          {kinds.map((kind) => (
            <MenuItem key={kind} value={kind}>
              {deliveryKindLabels[kind]}
            </MenuItem>
          ))}
        </TextField>
        <TextField label="Місто" {...field('city')} />
        <TextField label={pointLabel(values.kind)} {...field('point')} />
        <TextField label="Отримувач" {...field('recipientName')} />
        <TextField
          label="Телефон отримувача"
          {...field('recipientPhone')}
          helperText={errors.recipientPhone ?? 'Наприклад 067 123 45 67.'}
          slotProps={{ htmlInput: { inputMode: 'tel' } }}
        />
        <TextField
          label="Назва адреси"
          {...field('label')}
          helperText="Необов'язково, наприклад «Склад»."
        />
        <TextField label="Коментар" multiline minRows={2} {...field('comment')} />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
