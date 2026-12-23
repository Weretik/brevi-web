import { ReferenceEditorDrawer } from '@admin/references/ui';
import { usePageRights } from '@admin/shared/ui';
import { useGetTelephonyStaffQuery } from '@admin/telephony/data-access';
import { Alert, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';

import { useInternalLineEditor } from './use-internal-line-editor';

import type { InternalLineTarget } from './use-internal-line-editor';

interface Props {
  target: InternalLineTarget;
  onClose: () => void;
}

/** «Внутрішній номер»: which manager answers on a Binotel internal number (TEL-001 R-09). */
export function InternalLineDrawer({ target, onClose }: Props) {
  const editor = useInternalLineEditor(target, onClose);
  const staff = useGetTelephonyStaffQuery();
  const { canEdit } = usePageRights();
  const { existing, values, errors } = editor;
  const readOnly = !editor.editing;

  return (
    <ReferenceEditorDrawer
      titleId="internal-line-drawer-title"
      title={existing ? `Внутрішній номер ${existing.number}` : 'Новий внутрішній номер'}
      description="Дзвінки цього номера в картках клієнтів показують обраного менеджера."
      formId="internal-line-form"
      paperWidth={480}
      readOnly={readOnly}
      saving={editor.saving}
      notice={editor.notice}
      readActions={
        existing && canEdit ? (
          <Button color="error" disabled={editor.saving} onClick={() => void editor.deleteLine()}>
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
        {staff.isError && <Alert severity="error">Не вдалося завантажити список менеджерів.</Alert>}
        <TextField
          label="Внутрішній номер"
          value={values.number}
          disabled={readOnly || existing !== null}
          error={Boolean(errors.number)}
          helperText={errors.number ?? 'Як у Binotel, лише цифри.'}
          slotProps={{ htmlInput: { inputMode: 'numeric', maxLength: 10 } }}
          onChange={(event) => editor.change({ number: event.target.value })}
        />
        <TextField
          select
          label="Менеджер"
          value={values.staffUserId || ''}
          disabled={readOnly}
          error={Boolean(errors.staffUserId)}
          helperText={errors.staffUserId}
          onChange={(event) => editor.change({ staffUserId: Number(event.target.value) })}
        >
          {(staff.data ?? []).map((member) => (
            <MenuItem key={member.id} value={member.id}>
              {member.name}
            </MenuItem>
          ))}
        </TextField>
        {existing?.binotelName && (
          <Typography variant="body2" color="text.secondary">
            Binotel називає цей номер «{existing.binotelName}».
          </Typography>
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
