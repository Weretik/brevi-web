import { formatLedgerDate } from '@admin/accounting/model';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Button, Stack, TextField, Typography } from '@mui/material';

import { useReceivablesStartDate } from '../../hooks/customer-card/use-receivables-start-date';

/**
 * «Дата початку обліку боргів» (REC-001), director only: one date for every client. Deals and
 * payments before it leave «Взаєморозрахунки»; old debts are typed as «Початковий борг».
 */
export function ReceivablesStartDateDrawer({ onClose }: { onClose: () => void }) {
  const editor = useReceivablesStartDate();
  const { policy } = editor;
  return (
    <ReferenceEditorDrawer
      titleId="receivables-start-date-title"
      title="Дата початку обліку боргів"
      description="Одна дата для всіх клієнтів"
      formId="receivables-start-date-form"
      paperWidth={480}
      readOnly={false}
      saving={editor.saving}
      saveDisabled={!editor.changed}
      notice={editor.notice}
      onClose={onClose}
      onEdit={() => undefined}
      onSubmit={editor.submit}
    >
      <Stack sx={{ gap: 2 }}>
        {editor.loadFailed && <Alert severity="error">Не вдалося завантажити дату.</Alert>}
        {editor.error && <Alert severity="error">{editor.error}</Alert>}
        <Typography variant="body2">
          Угоди й оплати до цієї дати не входять у борг жодного клієнта. Якщо клієнт на цю дату
          справді був винен, внесіть суму як «Початковий борг» у його картці.
        </Typography>
        <TextField
          label="Рахувати борги з"
          type="date"
          value={editor.value}
          disabled={!policy || editor.saving}
          onChange={(event) => editor.setDate(event.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        {editor.value && (
          <Button
            sx={{ alignSelf: 'flex-start' }}
            disabled={editor.saving}
            onClick={() => editor.setDate('')}
          >
            Прибрати дату (рахувати все)
          </Button>
        )}
        {policy?.changedAt && (
          <Typography variant="caption" color="text.secondary">
            Змінено {formatLedgerDate(policy.changedAt.slice(0, 10))}
            {policy.changedBy ? `, ${policy.changedBy}` : ''}
          </Typography>
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
