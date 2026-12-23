import { useGetCustomerResponsiblesQuery } from '@admin/counterparties/data-access';
import { CustomerFields } from '@admin/counterparties/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Button, Stack } from '@mui/material';

import { DuplicateCandidates } from './duplicate-candidates';
import { useCustomerCreate } from '../../hooks/customers/use-customer-create';

interface Props {
  onClose: () => void;
  /** The panel stays open; the page may show the same message. */
  onSaved: (message: string) => void;
}

/** «Додати клієнта»: the same side panel as the other reference tables. */
export function CustomerCreateDrawer({ onClose, onSaved }: Props) {
  const editor = useCustomerCreate(onSaved);
  const responsibles = useGetCustomerResponsiblesQuery();
  return (
    <ReferenceEditorDrawer
      titleId="customer-create-drawer-title"
      title={editor.created ? 'Редагувати клієнта' : 'Новий клієнт'}
      description="Назва не є унікальним ідентифікатором. Перевірте схожі записи перед створенням."
      formId="customer-create-form"
      paperWidth={560}
      readOnly={false}
      saving={editor.saving}
      saveDisabled={editor.unchanged}
      notice={editor.notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={editor.save}
    >
      <Stack sx={{ gap: 2 }}>
        {editor.error && <Alert severity="error">{editor.error}</Alert>}
        <CustomerFields
          draft={editor.draft}
          errors={editor.errors}
          disabled={editor.saving}
          showActive={false}
          responsibles={responsibles.data ?? []}
          onChange={editor.setDraft}
        />
        <Button
          sx={{ alignSelf: 'flex-start' }}
          disabled={editor.saving || !editor.draft.displayName.trim()}
          onClick={editor.checkDuplicates}
        >
          Перевірити схожих
        </Button>
        {editor.duplicates && (
          <DuplicateCandidates term={editor.duplicates} currentId={editor.created?.publicId} />
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
