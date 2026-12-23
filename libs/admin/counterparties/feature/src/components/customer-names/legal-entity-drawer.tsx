import { LegalEntityFields } from '@admin/counterparties/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Stack } from '@mui/material';

import { useLegalEntityEditor } from '../../hooks/customer-names/use-legal-entity-editor';

import type { CustomerDetail, LegalEntity } from '@admin/counterparties/model';

interface Props {
  customer: CustomerDetail;
  /** null for «Додати юрособу». */
  entity: LegalEntity | null;
  /** Every entity of the card; the first one becomes the primary. */
  entities: readonly LegalEntity[];
  onClose: () => void;
}

/** «Юрособа» of a client in the side panel (CP-004): name, code, IBAN, address, «Основна». */
export function LegalEntityDrawer({ customer, entity, entities, onClose }: Props) {
  const editor = useLegalEntityEditor(customer, entity, entities);
  return (
    <ReferenceEditorDrawer
      titleId="legal-entity-drawer-title"
      title={entity ? 'Редагувати юрособу' : 'Нова юрособа'}
      description={
        entity
          ? `${customer.displayName}. Збережені документи залишаться з попередніми реквізитами.`
          : customer.displayName
      }
      formId="legal-entity-form"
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
        <LegalEntityFields
          draft={editor.draft}
          errors={editor.errors}
          disabled={editor.saving}
          primaryLocked={editor.primaryLocked}
          onChange={editor.change}
        />
      </Stack>
    </ReferenceEditorDrawer>
  );
}
