import { useGetCustomerResponsiblesQuery } from '@admin/counterparties/data-access';
import { CustomerFields } from '@admin/counterparties/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Button, Stack } from '@mui/material';
import { useState } from 'react';

import { DuplicateCandidates } from './duplicate-candidates';
import { useCustomerEdit } from '../../hooks/customers/use-customer-edit';

import type { CustomerDetail, CustomerDraft } from '@admin/counterparties/model';

interface Props {
  customer: CustomerDetail;
  saving: boolean;
  error: string | null;
  onDirty: (dirty: boolean) => void;
  onSave: (draft: CustomerDraft, revision: number) => Promise<CustomerDetail | null>;
  onClose: () => void;
}

/** «Редагувати» of a client card: the same side panel as adding a client (CARD-001). It stays open after a save. */
export function CustomerEditDrawer({
  customer: opened,
  saving,
  error,
  onDirty,
  onSave,
  onClose,
}: Props) {
  const editor = useCustomerEdit({ opened, onDirty, onSave });
  const { customer, draft } = editor;
  const responsibles = useGetCustomerResponsiblesQuery();
  const [duplicates, setDuplicates] = useState('');

  return (
    <ReferenceEditorDrawer
      titleId="customer-edit-drawer-title"
      title="Редагувати клієнта"
      description={customer.displayName}
      formId="customer-edit-form"
      paperWidth={560}
      readOnly={false}
      saving={saving}
      saveDisabled={!editor.dirty}
      notice={editor.notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={editor.submit}
    >
      <Stack sx={{ gap: 2 }}>
        {error && <Alert severity="error">{error}</Alert>}
        <CustomerFields
          draft={draft}
          errors={editor.errors}
          disabled={saving || !customer.canEdit}
          showActive
          responsibles={responsibles.data ?? []}
          responsibleName={customer.responsibleName}
          showLegal={false}
          onChange={editor.setDraft}
        />
        <Button
          sx={{ alignSelf: 'flex-start' }}
          disabled={saving || !draft.displayName.trim()}
          onClick={() => setDuplicates(draft.taxIdentity.trim() || draft.displayName.trim())}
        >
          Перевірити схожих
        </Button>
        {duplicates && <DuplicateCandidates term={duplicates} currentId={customer.publicId} />}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
