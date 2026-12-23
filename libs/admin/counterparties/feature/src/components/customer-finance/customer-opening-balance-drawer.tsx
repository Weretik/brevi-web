import { formatLedgerDate } from '@admin/accounting/model';
import { ReferenceEditorDrawer } from '@admin/references/ui';
import { Alert, Stack, TextField, Typography } from '@mui/material';

import { useCustomerOpeningBalance } from '../../hooks/customer-card/use-customer-opening-balance';

import type { CustomerOpeningBalance } from '@admin/accounting/model';

interface Props {
  balance: CustomerOpeningBalance;
  startDate: string;
  onClose: () => void;
}

/** «Початковий борг» of a client (REC-001), director only: the debt on the start date. */
export function CustomerOpeningBalanceDrawer({ balance: opened, startDate, onClose }: Props) {
  const editor = useCustomerOpeningBalance(opened);
  const { balance } = editor;
  return (
    <ReferenceEditorDrawer
      titleId="customer-opening-balance-title"
      title="Початковий борг"
      description={`Борг клієнта на ${formatLedgerDate(startDate)}`}
      formId="customer-opening-balance-form"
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
        {editor.error && <Alert severity="error">{editor.error}</Alert>}
        <Typography variant="body2">
          Сума, яку клієнт був винен на дату початку обліку. Якщо ми були винні клієнту (переплата),
          вкажіть суму з мінусом. Порожнє поле прибирає борг.
        </Typography>
        <TextField
          label="Сума, ₴"
          value={editor.values.amount}
          error={Boolean(editor.errors.amount)}
          helperText={editor.errors.amount ?? 'Наприклад 12 500,00 або -300'}
          disabled={editor.saving}
          onChange={(event) => editor.change('amount', event.target.value)}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
        />
        <TextField
          label="Коментар"
          value={editor.values.comment}
          error={Boolean(editor.errors.comment)}
          helperText={editor.errors.comment ?? 'Наприклад: за угоди з KeepinCRM'}
          disabled={editor.saving}
          multiline
          minRows={2}
          onChange={(event) => editor.change('comment', event.target.value)}
        />
        {balance.enteredAt && (
          <Typography variant="caption" color="text.secondary">
            Внесено {formatLedgerDate(balance.enteredAt.slice(0, 10))}
            {balance.enteredBy ? `, ${balance.enteredBy}` : ''}
          </Typography>
        )}
      </Stack>
    </ReferenceEditorDrawer>
  );
}
