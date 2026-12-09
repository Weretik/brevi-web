import { NewLeadFormFields } from '@admin/leads/ui';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert } from '@mui/material';

import type { NewLead } from '../../hooks/leads/use-new-lead';

/** «Додати ліда» in the standard side panel. */
export function NewLeadDrawer({ form }: { form: NewLead }) {
  return (
    <ReferenceEditorDrawer
      titleId="new-lead-title"
      title="Новий лід"
      description="Підприємство, яке знайшли не через таблицю: вхідний дзвінок, рекомендація"
      formId="new-lead"
      paperWidth={520}
      readOnly={false}
      saving={form.saving}
      submitLabel="Додати"
      onClose={form.close}
      onEdit={() => undefined}
      onSubmit={form.submit}
    >
      {form.error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {form.error}
        </Alert>
      )}
      <NewLeadFormFields
        values={form.values}
        errors={form.errors}
        showErrors={form.showErrors}
        disabled={form.saving}
        onChange={form.change}
      />
    </ReferenceEditorDrawer>
  );
}
