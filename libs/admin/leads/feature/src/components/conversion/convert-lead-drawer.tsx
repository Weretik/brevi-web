import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Button, CircularProgress, Stack, TextField } from '@mui/material';

import { ConvertLeadFields } from './convert-lead-fields';

import type { LeadConversionWindow } from '../../hooks/conversion/use-lead-conversion';
import type { LeadDetail, LeadPerson } from '@admin/leads/model';

interface Props {
  lead: LeadDetail;
  conversion: LeadConversionWindow;
  managers: readonly LeadPerson[];
}

/** «Перетворити на клієнта» (LEAD-003) in place of the lead card; closing leads back to the card. */
export function ConvertLeadDrawer({ lead, conversion, managers }: Props) {
  const { matches, form, errors, saving } = conversion;
  return (
    <ReferenceEditorDrawer
      titleId="convert-lead-title"
      title="Перетворити на клієнта"
      description={lead.company}
      formId="convert-lead"
      paperWidth={600}
      readOnly={false}
      saving={saving}
      saveDisabled={!conversion.ready}
      submitLabel="Перетворити"
      onClose={conversion.close}
      onEdit={() => undefined}
      onSubmit={conversion.submit}
    >
      <Stack sx={{ gap: 2.5 }}>
        {conversion.error && <Alert severity="error">{conversion.error}</Alert>}
        <TextField
          label="ЄДРПОУ / ІПН"
          size="small"
          value={form.taxCode}
          disabled={saving}
          error={Boolean(errors.taxCode)}
          helperText={errors.taxCode ?? 'Необов’язково: за ним точніше знайти наявного клієнта'}
          onChange={(event) =>
            conversion.change({ taxCode: event.target.value, choice: null, confirmNew: false })
          }
        />
        {matches.error ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" onClick={matches.retry}>
                Повторити
              </Button>
            }
          >
            {matches.error}
          </Alert>
        ) : matches.data ? (
          <ConvertLeadFields
            lead={lead}
            matches={matches.data}
            conversion={conversion}
            managers={managers}
          />
        ) : (
          <CircularProgress size={24} aria-label="Пошук схожих клієнтів" />
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
