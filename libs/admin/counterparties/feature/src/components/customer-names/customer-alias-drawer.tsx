import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Stack, TextField } from '@mui/material';

import { useCustomerAliasEditor } from '../../hooks/customer-names/use-customer-alias-editor';

import type { CustomerAlias, CustomerDetail } from '@admin/counterparties/model';

interface Props {
  customer: CustomerDetail;
  /** null for «Додати назву». */
  alias: CustomerAlias | null;
  aliases: readonly CustomerAlias[];
  onClose: () => void;
}

/** Another name of a client in the side panel (CP-004): the search finds the card by it. */
export function CustomerAliasDrawer({ customer, alias, aliases, onClose }: Props) {
  const editor = useCustomerAliasEditor(customer, alias, aliases);
  return (
    <ReferenceEditorDrawer
      titleId="customer-alias-drawer-title"
      title={alias ? 'Редагувати назву' : 'Інша назва клієнта'}
      description={`${customer.displayName}. За цією назвою пошук знайде картку.`}
      formId="customer-alias-form"
      paperWidth={480}
      readOnly={false}
      saving={editor.saving}
      saveDisabled={!editor.dirty || editor.settling}
      notice={editor.notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={editor.save}
    >
      <Stack sx={{ gap: 2 }}>
        {editor.error && <Alert severity="error">{editor.error}</Alert>}
        <TextField
          label="Назва"
          required
          value={editor.name}
          disabled={editor.saving}
          error={!!editor.nameError}
          helperText={editor.nameError}
          onChange={(event) => editor.change(event.target.value)}
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
